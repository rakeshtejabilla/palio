import { Logger } from '@nestjs/common';
import { PulledRecord } from '../../../common/services/cloud-api.service';
import { BaseSyncStrategy, PullResult, PushResult } from './base-sync-strategy';
import { LocalUserBatchEnrollment } from '../../../database/entities/local/user-batch-enrollment.entity';
import { User as LocalUser } from '../../../database/entities/local/user.entity';
import { Batch as LocalBatch } from '../../../database/entities/local/batch.entity';

export class UserBatchEnrollmentPullStrategy extends BaseSyncStrategy {
  private readonly logger = new Logger(UserBatchEnrollmentPullStrategy.name);

  getEntityName(): string {
    return 'USER_BATCH_ENROLLMENTS';
  }

  async pushToCloud(): Promise<PushResult> {
    throw new Error(
      'Push operation not supported in UserBatchEnrollmentPullStrategy',
    );
  }

  async pullFromCloud(): Promise<PullResult> {
    const result: PullResult = {
      totalRecords: 0,
      processedRecords: 0,
      failedRecords: 0,
      errors: [],
    };

    try {
      this.logger.log(
        `Starting user batch enrollment pull (via API) for school: ${this.context.schoolId}`,
      );

      const localEnrollRepo = this.context.localDataSource.getRepository(
        LocalUserBatchEnrollment,
      );
      const localUserRepo =
        this.context.localDataSource.getRepository(LocalUser);
      const localBatchRepo =
        this.context.localDataSource.getRepository(LocalBatch);

      const localCount = await localEnrollRepo.count({
        where: { school_id: this.context.schoolId },
      });

      const apiRes =
        await this.context.cloudApiService.pullUserBatchEnrollments(
          localCount > 0,
          this.context.syncMetadata?.last_cloud_pull_at,
        );

      const cloudEnrollments = apiRes.enrollments ?? [];
      result.totalRecords = cloudEnrollments.length;

      if (cloudEnrollments.length === 0) {
        this.logger.log('No batch enrollments to pull. Skipping.');
        await this.updateSyncMetadata();
        return result;
      }

      const stored: PulledRecord[] = [];
      for (const ce of cloudEnrollments) {
        try {
          const localUser = await localUserRepo.findOne({
            where: { universal_id: ce.user_universal_id },
          });
          if (!localUser) {
            throw new Error(
              `Local user ${ce.user_universal_id} not found. Sync users first.`,
            );
          }

          const localBatch = await localBatchRepo.findOne({
            where: { universal_id: ce.batch_universal_id },
          });
          if (!localBatch) {
            throw new Error(
              `Local batch ${ce.batch_universal_id} not found. Sync batches first.`,
            );
          }

          const existing = await localEnrollRepo.findOne({
            where: [
              { id: ce.id },
              {
                user_id: localUser.id,
                batch_id: localBatch.id,
                school_id: this.context.schoolId,
              },
            ],
          });

          if (existing) {
            if (new Date(ce.updated_at) > new Date(existing.updated_at)) {
              await localEnrollRepo.update(
                { id: existing.id },
                {
                  academic_year: ce.academic_year,
                  status: ce.status,
                  enrolled_at: ce.enrolled_at
                    ? new Date(ce.enrolled_at)
                    : existing.enrolled_at,
                  completed_at: ce.completed_at
                    ? new Date(ce.completed_at)
                    : null,
                  sync_status: 'synced',
                  updated_at: ce.updated_at
                    ? new Date(ce.updated_at)
                    : new Date(),
                },
              );
            }
          } else {
            const newEnroll = localEnrollRepo.create({
              id: ce.id,
              universal_id: ce.universal_id ?? `${localUser.universal_id}_${localBatch.universal_id}`,
              user_id: localUser.id,
              batch_id: localBatch.id,
              school_id: this.context.schoolId,
              academic_year: ce.academic_year,
              status: ce.status ?? 'active',
              enrolled_at: ce.enrolled_at
                ? new Date(ce.enrolled_at)
                : new Date(),
              completed_at: ce.completed_at ? new Date(ce.completed_at) : null,
              sync_status: 'synced',
              created_at: ce.created_at ? new Date(ce.created_at) : new Date(),
              updated_at: ce.updated_at ? new Date(ce.updated_at) : new Date(),
            });
            await localEnrollRepo.save(newEnroll);
          }

          result.processedRecords++;
          stored.push({ id: ce.id, updated_at: ce.updated_at });
        } catch (err) {
          result.failedRecords++;
          result.errors.push(
            `Failed to pull batch enrollment ${ce.id}: ${err.message}`,
          );
        }
      }

      await this.acknowledgePull('USER_BATCH_ENROLLMENTS', stored);
      await this.updateJobProgress(
        result.processedRecords,
        cloudEnrollments.length,
      );
      await this.updateSyncMetadata();
      this.logger.log(
        `User batch enrollment pull completed: ${result.processedRecords} processed, ${result.failedRecords} failed`,
      );
    } catch (error) {
      this.logger.error(
        `User batch enrollment pull failed: ${error.message}`,
        error.stack,
      );
      result.errors.push(error.message);
      throw error;
    }

    return result;
  }
}
