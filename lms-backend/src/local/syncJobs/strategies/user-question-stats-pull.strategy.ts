import { Logger } from '@nestjs/common';
import { PulledRecord } from '../../../common/services/cloud-api.service';
import { BaseSyncStrategy, PullResult } from './base-sync-strategy';
import { LocalUserQuestionStats } from '../../../database/entities/local/user-question-stats.entity';
import { User as LocalUser } from '../../../database/entities/local/user.entity';

export class UserQuestionStatsPullStrategy extends BaseSyncStrategy {
  private readonly logger = new Logger(UserQuestionStatsPullStrategy.name);

  getEntityName(): string {
    return 'USER_QUESTION_STATS';
  }

  async pushToCloud(): Promise<any> {
    throw new Error(
      'Push operation not supported in UserQuestionStatsPullStrategy',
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
        `Starting user question stats pull (via API) from cloud to local for school: ${this.context.schoolId}`,
      );

      const localStatsRepo = this.context.localDataSource.getRepository(
        LocalUserQuestionStats,
      );
      const localUserRepo =
        this.context.localDataSource.getRepository(LocalUser);

      const localCount = await localStatsRepo.count({
        where: { school_id: this.context.schoolId },
      });

      const apiRes = await this.context.cloudApiService.pullUserQuestionStats(
        localCount > 0,
        this.context.syncMetadata?.last_cloud_pull_at,
      );

      const cloudStats = apiRes.stats ?? [];
      result.totalRecords = cloudStats.length;

      if (cloudStats.length === 0) {
        this.logger.log('No user question stats to pull. Skipping.');
        await this.updateSyncMetadata();
        return result;
      }

      const stored: PulledRecord[] = [];
      for (const cs of cloudStats) {
        try {
          const localUser = await localUserRepo.findOne({
            where: { universal_id: cs.user_universal_id },
          });
          if (!localUser) {
            throw new Error(
              `Local user ${cs.user_universal_id} not found. Sync users first.`,
            );
          }

          const existing = await localStatsRepo.findOne({
            where: { id: cs.id },
          });

          const statData = {
            universal_id: cs.universal_id,
            user_id: localUser.id,
            school_id: this.context.schoolId,
            batch_id: cs.batch_id,
            blooms_id: cs.blooms_id,
            deep_topic_id: cs.deep_topic_id,
            practice_question_id: cs.practice_question_id,
            metadata: cs.metadata,
            verdict: cs.verdict,
            answered_at: cs.answered_at ? new Date(cs.answered_at) : new Date(),
            options: cs.options,
            answer: cs.answer,
            selected_answer: cs.selected_answer,
            solution: cs.solution,
            time_taken: cs.time_taken,
            question: cs.question,
            label1: cs.label1,
            label2: cs.label2,
            label3: cs.label3,
            label4: cs.label4,
            deep_topic_name: cs.deep_topic_name,
            sync_status: 'synced',
            updated_at: cs.updated_at ? new Date(cs.updated_at) : new Date(),
          };

          if (existing) {
            if (new Date(cs.updated_at) > new Date(existing.updated_at)) {
              await localStatsRepo.update({ id: cs.id }, statData);
            }
          } else {
            await localStatsRepo.save(
              localStatsRepo.create({
                id: cs.id,
                ...statData,
                created_at: cs.created_at
                  ? new Date(cs.created_at)
                  : new Date(),
              }),
            );
          }

          result.processedRecords++;
          stored.push({ id: cs.id, updated_at: cs.updated_at });
        } catch (err) {
          result.failedRecords++;
          result.errors.push(
            `Failed to pull question stat ${cs.id}: ${err.message}`,
          );
        }
      }

      await this.acknowledgePull('USER_QUESTION_STATS', stored);
      await this.updateJobProgress(result.processedRecords, cloudStats.length);
      await this.updateSyncMetadata();

      this.logger.log(
        `User question stats pull completed: ${result.processedRecords} processed, ${result.failedRecords} failed`,
      );
    } catch (error) {
      this.logger.error(
        `User question stats pull failed: ${error.message}`,
        error.stack,
      );
      result.errors.push(error.message);
      throw error;
    }

    return result;
  }
}
