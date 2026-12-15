import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import { CloudAPIService } from '../../common/services/cloud-api.service';
import { SyncService } from './sync.service';

interface AdminSession {
  token: string;
  schoolId: string;
  userId: string;
  role: string;
}

const POLL_INTERVAL_MS = 20_000;

/**
 * Runs Pull/Push requests that were clicked on the cloud site. Starts when the
 * school admin logs in here (their token authorises the cloud calls) and then
 * asks the cloud for new requests until that token expires.
 */
@Injectable()
export class CloudRequestPoller implements OnModuleDestroy {
  private readonly logger = new Logger(CloudRequestPoller.name);
  private session?: AdminSession;
  private timer?: NodeJS.Timeout;
  private busy = false;
  private lastError?: string;

  constructor(private readonly syncService: SyncService) {}

  start(session: AdminSession): void {
    if (!process.env.CLOUD_SERVER_URL) return;
    this.session = session;
    this.lastError = undefined;
    if (!this.timer) {
      this.timer = setInterval(() => void this.poll(), POLL_INTERVAL_MS);
    }
    void this.poll();
  }

  onModuleDestroy() {
    this.stop();
  }

  private stop() {
    if (this.timer) clearInterval(this.timer);
    this.timer = undefined;
  }

  private async poll(): Promise<void> {
    if (this.busy || !this.session) return;
    this.busy = true;
    const session = this.session;
    try {
      const cloudApi = new CloudAPIService({
        cloudServerUrl: process.env.CLOUD_SERVER_URL,
        userToken: session.token,
        timeout: 15000,
      });
      const requests = await cloudApi.claimSyncRequests();
      this.lastError = undefined;

      for (const request of requests) {
        this.logger.log(`Running ${request.direction} requested on the cloud`);
        let success = true;
        let errorMessage: string | undefined;
        try {
          const job = await this.syncService.runCloudRequest(
            request.direction,
            request.entities,
            session.schoolId,
            session.userId,
            session.role,
            session.token,
          );
          errorMessage = job.error_message || undefined;
        } catch (err) {
          success = false;
          errorMessage = err.message;
        }
        await cloudApi.completeSyncRequest(request.id, success, errorMessage);
      }
    } catch (err) {
      // Offline is normal for a school server: log each problem once
      if (err.message !== this.lastError) {
        this.logger.warn(`Could not check cloud sync requests: ${err.message}`);
        this.lastError = err.message;
      }
      if (/UNAUTHENTICATED|Unauthorized/i.test(err.message)) {
        this.logger.warn(
          'Cloud rejected the admin token (expired, or JWT_SECRET differs from the cloud). Checking resumes at the next admin login.',
        );
        if (this.session === session) this.stop();
      }
    } finally {
      this.busy = false;
    }
  }
}
