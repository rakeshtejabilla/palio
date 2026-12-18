import { Logger } from '@nestjs/common';
import { BaseSyncStrategy, PushResult, PullResult, sentVersion } from './base-sync-strategy';
import { LocalUserBatchEnrollment } from '../../../database/entities/local/user-batch-enrollment.entity';
import { User as LocalUser } from '../../../database/entities/local/user.entity';
import { Batch as LocalBatch } from '../../../database/entities/local/batch.entity';

export class UserBatchEnrollmentPushStrategy extends BaseSyncStrategy {
  private readonly logger = new Logger(UserBatchEnrollmentPushStrategy.name);

  getEntityName(): string {
    return 'USER_BATCH_ENROLLMENTS';
  }

  async pullFromCloud(): Promise<PullResult> {
    throw new Error(
      'Pull operation not supported in UserBatchEnrollmentPushStrategy',
    );
  }

  async pushToCloud(): Promise<PushResult> {
    const result: PushResult = {
      totalRecords: 0,
      processedRecords: 0,
      failedRecords: 0,
      errors: [],
    };

    try {
      this.logger.log(
        `Starting user batch enrollment push (via API) from local to cloud for school: ${this.context.schoolId}`,
      );

      const localEnrollmentRepo = this.context.localDataSource.getRepository(
        LocalUserBatchEnrollment,
      );
      const localUserRepo =
        this.context.localDataSource.getRepository(LocalUser);
      const localBatchRepo =
        this.context.localDataSource.getRepository(LocalBatch);

      const queryBuilder = localEnrollmentRepo
        .createQueryBuilder('enrollment')
        .leftJoinAndSelect('enrollment.user', 'user')
        .leftJoinAndSelect('enrollment.batch', 'batch')
        .where('enrollment.school_id = :schoolId', {
          schoolId: this.context.schoolId,
        })
        .andWhere('enrollment.deleted_at IS NULL');

      if (this.context.syncMetadata?.last_local_push_at) {
        queryBuilder.andWhere(
          '(enrollment.sync_status = :pendingStatus OR (enrollment.updated_at > :lastSync AND enrollment.sync_status != :syncedStatus))',
          {
            pendingStatus: 'pending',
            syncedStatus: 'synced',
            lastSync: this.context.syncMetadata.last_local_push_at,
          },
        );
      } else {
        queryBuilder.andWhere('enrollment.sync_status != :syncedStatus', {
          syncedStatus: 'synced',
        });
      }

      const localEnrollments = await queryBuilder.getMany();
      result.totalRecords = localEnrollments.length;

      this.logger.log(
        `Found ${localEnrollments.length} user batch enrollments to push to cloud`,
      );

      if (localEnrollments.length === 0) {
        this.logger.log('No batch enrollments to push. Skipping.');
        await this.updatePushSyncMetadata();
        return result;
      }

      const validRecords: Array<{ entity: LocalUserBatchEnrollment; payload: any }> = [];

      for (const localEnrollment of localEnrollments) {
        try {
          const localUser =
            localEnrollment.user ||
            (await localUserRepo.findOne({
              where: { id: localEnrollment.user_id },
            }));
          if (!localUser || !localUser.universal_id) {
            throw new Error(
              `Local user ${localEnrollment.user_id} not found or has no universal_id. Please sync users first.`,
            );
          }

          const localBatch =
            localEnrollment.batch ||
            (await localBatchRepo.findOne({
              where: { id: localEnrollment.batch_id },
            }));
          if (!localBatch || !localBatch.universal_id) {
            throw new Error(
              `Local batch ${localEnrollment.batch_id} not found or has no universal_id. Please sync batches first.`,
            );
          }

          validRecords.push({
            entity: localEnrollment,
            payload: {
              id: localEnrollment.id,
              universal_id: localEnrollment.universal_id,
              user_universal_id: localUser.universal_id,
              batch_universal_id: localBatch.universal_id,
              school_id: localEnrollment.school_id,
              academic_year: localEnrollment.academic_year,
              status: localEnrollment.status,
              enrolled_at: localEnrollment.enrolled_at,
              completed_at: localEnrollment.completed_at,
              updated_at: localEnrollment.updated_at,
              created_at: localEnrollment.created_at,
            },
          });
        } catch (err) {
          result.failedRecords++;
          result.errors.push(
            `Failed to prepare batch enrollment ${localEnrollment.id}: ${err.message}`,
          );
        }
      }

      let offset = 0;
      const batchSize = this.context.batchSize;

      while (offset < validRecords.length) {
        const slice = validRecords.slice(offset, offset + batchSize);
        const apiRes =
          await this.context.cloudApiService.pushUserBatchEnrollments(
            slice.map((s) => s.payload),
          );

        result.processedRecords += apiRes.processedCount;
        result.failedRecords += apiRes.failedCount;
        if (apiRes.errors?.length) {
          result.errors.push(...apiRes.errors);
        }

        const failedIds = new Set(
          (apiRes.errors ?? [])
            .map((e) => e.match(/^batch-enrollment ([^\s:]+)/)?.[1])
            .filter(Boolean),
        );

        for (const item of slice) {
          if (!failedIds.has(item.entity.id)) {
            await localEnrollmentRepo.update(
              sentVersion(item.entity.id, item.entity.updated_at),
              { sync_status: 'synced', updated_at: () => 'updated_at' },
            );
          }
        }

        offset += batchSize;
        await this.updatePushJobProgress(
          result.processedRecords,
          localEnrollments.length,
        );
      }

      await this.updatePushSyncMetadata();

      this.logger.log(
        `User batch enrollment push completed: ${result.processedRecords} processed, ${result.failedRecords} failed`,
      );
    } catch (error) {
      this.logger.error(
        `User batch enrollment push failed: ${error.message}`,
        error.stack,
      );
      result.errors.push(error.message);
      throw error;
    }

    return result;
  }
}
