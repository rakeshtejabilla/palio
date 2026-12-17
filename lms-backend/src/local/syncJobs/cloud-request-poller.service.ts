import {
  Inject,
  Injectable,
  Logger,
  OnApplicationBootstrap,
  OnModuleDestroy,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { DataSource, IsNull } from 'typeorm';
import { CloudAPIService } from '../../common/services/cloud-api.service';
import { Batch } from '../../database/entities/local/batch.entity';
import { User } from '../../database/entities/local/user.entity';
import { LocalUserBatchEnrollment as UserBatchEnrollment } from '../../database/entities/local/user-batch-enrollment.entity';
import { LocalUserClassEnrollment as UserClassEnrollment } from '../../database/entities/local/user-class-enrollment.entity';
import { LocalUserQuestionStats as UserQuestionStats } from '../../database/entities/local/user-question-stats.entity';
import { SyncDirection } from './enums/sync-direction.enum';
import { SyncEntity } from './enums/sync-entity.enum';
import { SyncService } from './sync.service';

interface AdminSession {
  token: string;
  schoolId: string;
  userId: string;
  role: string;
}

export interface AutoSyncState {
  connected: boolean;
  cloud_mode: boolean;
  last_sync_at?: Date;
  error?: string;
}

const POLL_INTERVAL_MS = 20_000;
const AUTO_SYNC_INTERVAL_MS = 2 * 60_000;
// Records the cloud refuses should not be sent again every two minutes
const RETRY_AFTER_ERROR_MS = 15 * 60_000;

/** What both sides can change; curriculum and analytics come with Pull */
const SCHOOL_DATA = [
  SyncEntity.BATCHES,
  SyncEntity.USERS,
  SyncEntity.USER_BATCH_ENROLLMENTS,
  SyncEntity.USER_CLASS_ENROLLMENTS,
  SyncEntity.USER_QUESTION_STATS,
];

/**
 * Keeps the school server connected to the cloud whenever there is internet:
 * runs Pull/Push requests clicked on the cloud site and sends new local data
 * by itself. Works without a login: calls are authorised as the school's admin
 * with the JWT_SECRET this server shares with the cloud.
 */
@Injectable()
export class CloudRequestPoller
  implements OnApplicationBootstrap, OnModuleDestroy
{
  private readonly logger = new Logger(CloudRequestPoller.name);
  private timer?: NodeJS.Timeout;
  private busy = false;
  private nextAutoSyncAt = 0;
  private state: AutoSyncState = { connected: false, cloud_mode: false };

  constructor(
    private readonly syncService: SyncService,
    private readonly jwtService: JwtService,
    @Inject('LOCAL_DATA_SOURCE') private readonly localDataSource: DataSource,
  ) {}

  onApplicationBootstrap() {
    if (process.env.IS_LOCAL_SERVER !== 'true') return;
    if (!process.env.CLOUD_SERVER_URL) return;
    this.timer = setInterval(() => void this.poll(), POLL_INTERVAL_MS);
    void this.poll();
  }

  onModuleDestroy() {
    if (this.timer) clearInterval(this.timer);
  }

  /** Sync right away, e.g. after the first login filled the database */
  wake(): void {
    this.nextAutoSyncAt = 0;
    if (this.timer) void this.poll();
  }

  getState(): AutoSyncState {
    return this.state;
  }

  /** Records of this school that the cloud does not have yet */
  async countUnsent(schoolId: string): Promise<number> {
    const where = { school_id: schoolId, sync_status: 'pending' };
    const counts = await Promise.all([
      this.localDataSource.getRepository(User).count({
        where: {
          school: { id: schoolId },
          sync_status: 'pending',
          deleted_at: IsNull(),
        },
      }),
      // Deleted batches are sent too
      this.localDataSource
        .getRepository(Batch)
        .count({ where, withDeleted: true }),
      ...[UserClassEnrollment, UserQuestionStats].map((entity) =>
        this.localDataSource.getRepository<any>(entity).count({ where }),
      ),
      this.localDataSource
        .getRepository(UserBatchEnrollment)
        .count({ where: { ...where, deleted_at: IsNull() } }),
    ]);
    return counts.reduce((sum, n) => sum + n, 0);
  }

  private async createSession(): Promise<AdminSession | null> {
    const admin = await this.localDataSource
      .getRepository(User)
      .createQueryBuilder('user')
      .innerJoinAndSelect('user.school', 'school')
      .innerJoinAndSelect('user.role', 'role', `role.name = 'admin'`)
      .where('user.is_active = true AND user.deleted_at IS NULL')
      .orderBy('user.created_at', 'ASC')
      .getOne();
    if (!admin) return null; // empty database: nobody has logged in yet

    const token = this.jwtService.sign({
      email: admin.email,
      sub: admin.id,
      role: 'admin',
      origin: 'local',
      school_id: admin.school.id,
    });
    return {
      token,
      schoolId: admin.school.id,
      userId: admin.id,
      role: 'admin',
    };
  }

  private async poll(): Promise<void> {
    if (this.busy) return;
    this.busy = true;
    try {
      const session = await this.createSession();
      if (!session) return;
      const cloudApi = new CloudAPIService({
        cloudServerUrl: process.env.CLOUD_SERVER_URL,
        userToken: session.token,
        timeout: 15000,
      });
      await this.runCloudRequests(cloudApi, session);
      if (Date.now() >= this.nextAutoSyncAt) {
        this.nextAutoSyncAt = Date.now() + AUTO_SYNC_INTERVAL_MS;
        await this.autoSync(cloudApi, session);
      }
      this.state = { ...this.state, connected: true };
    } catch (err) {
      // Offline is normal for a school server: log each problem once
      if (err.message !== this.state.error) {
        this.logger.warn(`Could not sync with the cloud: ${err.message}`);
      }
      if (/UNAUTHENTICATED|Unauthorized/i.test(err.message)) {
        this.logger.warn('JWT_SECRET must be the same here and on the cloud.');
      }
      this.state = { ...this.state, connected: false, error: err.message };
      // Back online: send the data at the next check
      this.nextAutoSyncAt = 0;
    } finally {
      this.busy = false;
    }
  }

  private async runCloudRequests(
    cloudApi: CloudAPIService,
    session: AdminSession,
  ): Promise<void> {
    for (const request of await cloudApi.claimSyncRequests()) {
      this.logger.log(`Running ${request.direction} requested on the cloud`);
      let success = true;
      let errorMessage: string | undefined;
      try {
        const job = await this.syncService.runAndWait(
          request.direction,
          request.entities,
          session,
          { step: 'Requested on the cloud site', from: 'cloud', analyse: true },
        );
        errorMessage = job.error_message || undefined;
      } catch (err) {
        success = false;
        errorMessage = err.message;
      }
      await cloudApi.completeSyncRequest(request.id, success, errorMessage);
    }
  }

  /**
   * Sends new local data as a backup. Analysis is not started: that happens
   * when someone clicks Push.
   */
  private async autoSync(
    cloudApi: CloudAPIService,
    session: AdminSession,
  ): Promise<void> {
    const cloud = await cloudApi.getSchoolState();
    this.state = { ...this.state, cloud_mode: cloud.cloud_only };
    if (cloud.cloud_only) {
      this.state.error = undefined;
      return;
    }

    let error: string | undefined;
    // Back from Cloud mode: take over what was done there before sending
    if (cloud.has_changes) {
      const job = await this.syncService.runAndWait(
        SyncDirection.PULL,
        SCHOOL_DATA,
        session,
        { step: 'Automatic sync', from: 'local', analyse: false },
      );
      error = job.error_message || undefined;
    }
    if (await this.countUnsent(session.schoolId)) {
      const job = await this.syncService.runAndWait(
        SyncDirection.PUSH,
        SCHOOL_DATA,
        session,
        { step: 'Automatic push', from: 'local', analyse: false },
      );
      error = job.error_message || undefined;
    } else if (!error) {
      await cloudApi.reportPushFinished();
    }

    if (error) {
      this.nextAutoSyncAt = Date.now() + RETRY_AFTER_ERROR_MS;
      this.state = { ...this.state, error };
    } else {
      this.state = {
        ...this.state,
        error: undefined,
        last_sync_at: new Date(),
      };
    }
  }
}
