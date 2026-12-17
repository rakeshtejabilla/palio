import {
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
  OnModuleDestroy,
} from '@nestjs/common';
import { randomUUID } from 'crypto';
import Redis from 'ioredis';
import { redisConfig } from '../../config/redis.config';
import { SyncJob } from '../../database/entities/local/sync-job.entity';
import { SyncDirection } from '../../local/syncJobs/enums/sync-direction.enum';
import { SyncEntity } from '../../local/syncJobs/enums/sync-entity.enum';
import { SyncStatus } from '../../local/syncJobs/enums/sync-status.enum';

type StoredRequest = SyncJob & { entities: SyncEntity[]; note?: string };

const REQUEST_TTL_SECONDS = 7 * 24 * 60 * 60;
// A claimed request that never reports back may be picked up again after this
const CLAIM_TIMEOUT_MS = 10 * 60 * 1000;
// Local servers poll every 20s; after this they count as not connected
const SERVER_SEEN_TTL_SECONDS = 70;

/**
 * Pull/Push clicked on the cloud site. The cloud cannot reach a school's
 * machine, so the click is stored here (Redis, no DB tables) and the school's
 * local server claims it, runs the normal sync, and reports the result.
 */
@Injectable()
export class SyncRequestService implements OnModuleDestroy {
  private readonly logger = new Logger(SyncRequestService.name);
  private client?: Redis;

  private get redis(): Redis {
    if (!this.client) {
      this.client = new Redis(redisConfig);
      this.client.on('error', (err) =>
        this.logger.warn(`Redis error: ${err.message}`),
      );
    }
    return this.client;
  }

  onModuleDestroy() {
    this.client?.disconnect();
  }

  private requestKey = (id: string) => `palio:sync-request:${id}`;
  private openKey = (schoolId: string, direction: SyncDirection) =>
    `palio:sync-open:${schoolId}:${direction}`;
  private pushedKey = (schoolId: string) => `palio:last-push:${schoolId}`;
  private seenKey = (schoolId: string) => `palio:sync-seen:${schoolId}`;

  async create(
    direction: SyncDirection.PULL | SyncDirection.PUSH,
    entities: SyncEntity[],
    user: { sub: string; role: string; school_id: string },
    note?: string,
  ): Promise<SyncJob> {
    // Repeated clicks reuse the request that is still waiting
    const openId = await this.redis.get(
      this.openKey(user.school_id, direction),
    );
    const open = openId ? await this.load(openId) : null;
    if (open?.status === SyncStatus.PENDING) {
      open.note = note;
      await this.save(open);
      return this.describe(open);
    }

    const request = this.build(direction, entities, user, note);
    await this.save(request);
    await this.redis.set(
      this.openKey(user.school_id, direction),
      request.id,
      'EX',
      REQUEST_TTL_SECONDS,
    );
    this.logger.log(`${direction} requested for school ${user.school_id}`);
    return this.describe(request);
  }

  /** Cloud-only school: nothing to wait for, the click is done right away */
  async createCompleted(
    direction: SyncDirection.PULL | SyncDirection.PUSH,
    user: { sub: string; role: string; school_id: string },
    note: string,
  ): Promise<SyncJob> {
    const request = this.build(direction, [], user, note);
    request.status = SyncStatus.COMPLETED;
    request.progress_percentage = 100;
    request.started_at = request.completed_at = new Date();
    await this.save(request);
    return this.describe(request);
  }

  async recordPush(schoolId: string, errorMessage?: string): Promise<void> {
    await this.redis.set(
      this.pushedKey(schoolId),
      JSON.stringify({ at: new Date(), error: errorMessage || null }),
    );
  }

  async getLastPush(
    schoolId: string,
  ): Promise<{ at: string; error: string | null } | null> {
    const raw = await this.redis.get(this.pushedKey(schoolId));
    return raw ? JSON.parse(raw) : null;
  }

  private build(
    direction: SyncDirection,
    entities: SyncEntity[],
    user: { sub: string; role: string; school_id: string },
    note?: string,
  ): StoredRequest {
    const now = new Date();
    return {
      id: randomUUID(),
      school_id: user.school_id,
      initiated_by_user_id: user.sub,
      initiated_by_role: user.role,
      initiated_from: 'cloud',
      direction,
      status: SyncStatus.PENDING,
      total_batches: 0,
      processed_batches: 0,
      total_records: 0,
      processed_records: 0,
      local_to_cloud_total_records: 0,
      local_to_cloud_processed_records: 0,
      local_to_cloud_total_batches: 0,
      local_to_cloud_processed_batches: 0,
      cloud_to_local_total_records: 0,
      cloud_to_local_processed_records: 0,
      cloud_to_local_total_batches: 0,
      cloud_to_local_processed_batches: 0,
      progress_percentage: 0,
      current_step: null,
      error_message: null,
      started_at: null,
      completed_at: null,
      created_at: now,
      updated_at: now,
      entities,
      note,
    } as StoredRequest;
  }

  async get(id: string, schoolId: string): Promise<SyncJob> {
    return this.describe(await this.loadOwned(id, schoolId));
  }

  /** Called by the school's local server: returns the work it has to run. */
  async claim(schoolId: string): Promise<StoredRequest[]> {
    await this.redis.set(
      this.seenKey(schoolId),
      '1',
      'EX',
      SERVER_SEEN_TTL_SECONDS,
    );

    const claimed: StoredRequest[] = [];
    // Push first, so local work reaches the cloud before anything is pulled
    for (const direction of [SyncDirection.PUSH, SyncDirection.PULL]) {
      const id = await this.redis.get(this.openKey(schoolId, direction));
      const request = id ? await this.load(id) : null;
      if (!request) continue;
      const abandoned =
        request.status === SyncStatus.RUNNING &&
        Date.now() - request.updated_at.getTime() > CLAIM_TIMEOUT_MS;
      if (request.status !== SyncStatus.PENDING && !abandoned) continue;

      request.status = SyncStatus.RUNNING;
      request.started_at = new Date();
      await this.save(request);
      claimed.push(request);
    }
    return claimed;
  }

  async complete(
    id: string,
    schoolId: string,
    success: boolean,
    errorMessage?: string,
  ): Promise<boolean> {
    const request = await this.loadOwned(id, schoolId);
    request.status = success ? SyncStatus.COMPLETED : SyncStatus.FAILED;
    request.error_message = errorMessage || null;
    request.completed_at = new Date();
    if (success) request.progress_percentage = 100;
    await this.save(request);

    const openKey = this.openKey(schoolId, request.direction);
    if ((await this.redis.get(openKey)) === id) await this.redis.del(openKey);
    return true;
  }

  private async describe(request: StoredRequest): Promise<SyncJob> {
    if (request.status === SyncStatus.PENDING) {
      const connected = await this.redis.exists(
        this.seenKey(request.school_id),
      );
      request.current_step = connected
        ? 'Waiting for the school server to start the sync'
        : 'School server is not connected';
    } else if (request.status === SyncStatus.RUNNING) {
      request.current_step = 'The school server is syncing';
    } else {
      request.current_step = 'Completed';
    }
    if (request.note) {
      // Cloud-only jobs have nothing else to report
      request.current_step = request.entities.length
        ? `${request.note} ${request.current_step}`
        : request.note;
    }
    return request;
  }

  private async save(request: StoredRequest): Promise<void> {
    request.updated_at = new Date();
    await this.redis.set(
      this.requestKey(request.id),
      JSON.stringify(request),
      'EX',
      REQUEST_TTL_SECONDS,
    );
  }

  private async load(id: string): Promise<StoredRequest | null> {
    const raw = await this.redis.get(this.requestKey(id));
    if (!raw) return null;
    const request = JSON.parse(raw);
    for (const field of [
      'created_at',
      'updated_at',
      'started_at',
      'completed_at',
    ]) {
      if (request[field]) request[field] = new Date(request[field]);
    }
    return request;
  }

  private async loadOwned(
    id: string,
    schoolId: string,
  ): Promise<StoredRequest> {
    const request = await this.load(id);
    if (!request) throw new NotFoundException(`Sync job ${id} not found`);
    if (request.school_id !== schoolId) {
      throw new ForbiddenException(
        'You are not allowed to view this sync job.',
      );
    }
    return request;
  }
}
