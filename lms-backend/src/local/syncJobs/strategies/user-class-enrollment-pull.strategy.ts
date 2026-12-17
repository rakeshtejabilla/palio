import { Logger } from '@nestjs/common';
import { PulledRecord } from '../../../common/services/cloud-api.service';
import { BaseSyncStrategy, PullResult, PushResult } from './base-sync-strategy';
import { LocalUserClassEnrollment } from '../../../database/entities/local/user-class-enrollment.entity';
import { User as LocalUser } from '../../../database/entities/local/user.entity';
import { Class as LocalClass } from '../../../database/entities/local/class.entity';
import { Subject as LocalSubject } from '../../../database/entities/local/subject.entity';

export class UserClassEnrollmentPullStrategy extends BaseSyncStrategy {
  private readonly logger = new Logger(UserClassEnrollmentPullStrategy.name);

  getEntityName(): string {
    return 'USER_CLASS_ENROLLMENTS';
  }

  async pushToCloud(): Promise<PushResult> {
    throw new Error(
      'Push operation not supported in UserClassEnrollmentPullStrategy',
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
        `Starting user class enrollment pull (via API) for school: ${this.context.schoolId}`,
      );

      const localEnrollRepo = this.context.localDataSource.getRepository(
        LocalUserClassEnrollment,
      );
      const localUserRepo =
        this.context.localDataSource.getRepository(LocalUser);
      const localClassRepo =
        this.context.localDataSource.getRepository(LocalClass);
      const localSubjectRepo =
        this.context.localDataSource.getRepository(LocalSubject);

      const localCount = await localEnrollRepo.count({
        where: { school_id: this.context.schoolId },
      });

      const apiRes =
        await this.context.cloudApiService.pullUserClassEnrollments(
          localCount > 0,
          this.context.syncMetadata?.last_cloud_pull_at,
        );

      const cloudEnrollments = apiRes.enrollments ?? [];
      result.totalRecords = cloudEnrollments.length;

      if (cloudEnrollments.length === 0) {
        this.logger.log('No class enrollments to pull. Skipping.');
        await this.updateSyncMetadata();
        return result;
      }

      // Build name -> local ID lookup maps so IDs stay accurate on a fresh local DB
      const localClasses = await localClassRepo.find({
        where: { school: { id: this.context.schoolId } },
        relations: ['subjects'],
      });
      const classByName = new Map<string, LocalClass>();
      for (const lc of localClasses) {
        classByName.set(lc.name.toLowerCase(), lc);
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

          let targetClassId = ce.class_id;
          if (ce.class_name) {
            const matchedClass = classByName.get(ce.class_name.toLowerCase());
            if (matchedClass) targetClassId = matchedClass.id;
          }

          let targetSubjectId = ce.subject_id;
          if (ce.subject_name && targetClassId) {
            const matchedSubject = await localSubjectRepo.findOne({
              where: { name: ce.subject_name, class_id: targetClassId },
            });
            if (matchedSubject) targetSubjectId = matchedSubject.id;
          }

          const existing = await localEnrollRepo.findOne({
            where: { id: ce.id },
          });

          if (existing) {
            if (new Date(ce.updated_at) > new Date(existing.updated_at)) {
              await localEnrollRepo.update(
                { id: existing.id },
                {
                  class_id: targetClassId,
                  subject_id: targetSubjectId,
                  topic_id: ce.topic_id,
                  sub_topic_id: ce.sub_topic_id,
                  deep_topic_id: ce.deep_topic_id,
                  start_date: ce.start_date ? new Date(ce.start_date) : null,
                  end_date: ce.end_date ? new Date(ce.end_date) : null,
                  is_current: ce.is_current ?? true,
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
              universal_id: ce.universal_id ?? localUser.universal_id,
              user_id: localUser.id,
              school_id: this.context.schoolId,
              class_id: targetClassId,
              subject_id: targetSubjectId,
              topic_id: ce.topic_id,
              sub_topic_id: ce.sub_topic_id,
              deep_topic_id: ce.deep_topic_id,
              start_date: ce.start_date ? new Date(ce.start_date) : null,
              end_date: ce.end_date ? new Date(ce.end_date) : null,
              is_current: ce.is_current ?? true,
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
            `Failed to pull class enrollment ${ce.id}: ${err.message}`,
          );
        }
      }

      await this.acknowledgePull('USER_CLASS_ENROLLMENTS', stored);
      await this.updateJobProgress(
        result.processedRecords,
        cloudEnrollments.length,
      );
      await this.updateSyncMetadata();
      this.logger.log(
        `User class enrollment pull completed: ${result.processedRecords} processed, ${result.failedRecords} failed`,
      );
    } catch (error) {
      this.logger.error(
        `User class enrollment pull failed: ${error.message}`,
        error.stack,
      );
      result.errors.push(error.message);
      throw error;
    }

    return result;
  }
}
