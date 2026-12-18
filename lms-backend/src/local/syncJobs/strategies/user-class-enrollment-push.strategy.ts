import { Logger } from '@nestjs/common';
import { BaseSyncStrategy, PushResult, PullResult, sentVersion } from './base-sync-strategy';
import { LocalUserClassEnrollment } from '../../../database/entities/local/user-class-enrollment.entity';
import { User as LocalUser } from '../../../database/entities/local/user.entity';

export class UserClassEnrollmentPushStrategy extends BaseSyncStrategy {
  private readonly logger = new Logger(UserClassEnrollmentPushStrategy.name);

  getEntityName(): string {
    return 'USER_CLASS_ENROLLMENTS';
  }

  async pullFromCloud(): Promise<PullResult> {
    throw new Error(
      'Pull operation not supported in UserClassEnrollmentPushStrategy',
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
        `Starting user class enrollment push (via API) from local to cloud for school: ${this.context.schoolId}`,
      );

      const localEnrollmentRepo = this.context.localDataSource.getRepository(
        LocalUserClassEnrollment,
      );
      const localUserRepo =
        this.context.localDataSource.getRepository(LocalUser);

      const queryBuilder = localEnrollmentRepo
        .createQueryBuilder('enrollment')
        .where('enrollment.school_id = :schoolId', {
          schoolId: this.context.schoolId,
        });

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
        `Found ${localEnrollments.length} user class enrollments to push to cloud`,
      );

      if (localEnrollments.length === 0) {
        this.logger.log('No enrollments to push. Skipping.');
        await this.updatePushSyncMetadata();
        return result;
      }

      const validRecords: Array<{ entity: LocalUserClassEnrollment; payload: any }> = [];

      for (const localEnrollment of localEnrollments) {
        try {
          const localUser = await localUserRepo.findOne({
            where: { id: localEnrollment.user_id },
          });

          if (!localUser || !localUser.universal_id) {
            throw new Error(
              `Local user ${localEnrollment.user_id} not found or has no universal_id. Please sync users first.`,
            );
          }

          validRecords.push({
            entity: localEnrollment,
            payload: {
              id: localEnrollment.id,
              universal_id: localUser.universal_id,
              user_universal_id: localUser.universal_id,
              school_id: localEnrollment.school_id,
              class_id: localEnrollment.class_id,
              subject_id: localEnrollment.subject_id,
              topic_id: localEnrollment.topic_id,
              sub_topic_id: localEnrollment.sub_topic_id,
              deep_topic_id: localEnrollment.deep_topic_id,
              start_date: localEnrollment.start_date,
              end_date: localEnrollment.end_date,
              is_current: localEnrollment.is_current,
              updated_at: localEnrollment.updated_at,
              created_at: localEnrollment.created_at,
            },
          });
        } catch (err) {
          result.failedRecords++;
          result.errors.push(
            `Failed to prepare enrollment ${localEnrollment.id}: ${err.message}`,
          );
        }
      }

      let offset = 0;
      const batchSize = this.context.batchSize;

      while (offset < validRecords.length) {
        const slice = validRecords.slice(offset, offset + batchSize);
        const apiRes =
          await this.context.cloudApiService.pushUserClassEnrollments(
            slice.map((s) => s.payload),
          );

        result.processedRecords += apiRes.processedCount;
        result.failedRecords += apiRes.failedCount;
        if (apiRes.errors?.length) {
          result.errors.push(...apiRes.errors);
        }

        const failedIds = new Set(
          (apiRes.errors ?? [])
            .map((e) => e.match(/^class-enrollment ([^\s:]+)/)?.[1])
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
        `User class enrollment push completed: ${result.processedRecords} processed, ${result.failedRecords} failed`,
      );
    } catch (error) {
      this.logger.error(
        `User class enrollment push failed: ${error.message}`,
        error.stack,
      );
      result.errors.push(error.message);
      throw error;
    }

    return result;
  }
}
