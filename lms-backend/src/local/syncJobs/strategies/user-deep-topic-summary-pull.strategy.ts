import { Logger } from '@nestjs/common';
import { BaseSyncStrategy, PullResult, PushResult } from './base-sync-strategy';
import { LocalUserDeepTopicSummary } from '../../../database/entities/local/user-deep-topic-summary.entity';
import { User as LocalUser } from '../../../database/entities/local/user.entity';

export class UserDeepTopicSummaryPullStrategy extends BaseSyncStrategy {
  private readonly logger = new Logger(UserDeepTopicSummaryPullStrategy.name);

  getEntityName(): string {
    return 'USER_DEEP_TOPIC_SUMMARY';
  }

  async pushToCloud(): Promise<PushResult> {
    throw new Error(
      'Push operation not supported in UserDeepTopicSummaryPullStrategy',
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
        `Starting user deep topic summary pull (via API) from cloud to local for school: ${this.context.schoolId}`,
      );

      const localSummaryRepo = this.context.localDataSource.getRepository(
        LocalUserDeepTopicSummary,
      );
      const localUserRepo =
        this.context.localDataSource.getRepository(LocalUser);

      const apiRes =
        await this.context.cloudApiService.pullDeepTopicSummaries(
          this.context.syncMetadata?.last_cloud_pull_at,
        );

      const cloudSummaries = apiRes.summaries ?? [];
      result.totalRecords = cloudSummaries.length;

      this.logger.log(
        `Found ${cloudSummaries.length} user deep topic summaries to sync for this school`,
      );

      if (cloudSummaries.length === 0) {
        this.logger.log('No user deep topic summaries to sync. Skipping.');
        await this.updateSyncMetadata();
        return result;
      }

      let offset = 0;
      const batchSize = this.context.batchSize;

      while (offset < cloudSummaries.length) {
        const batchSummaries = cloudSummaries.slice(offset, offset + batchSize);
        for (const cloudSummary of batchSummaries) {
          try {
            const localUser = await localUserRepo.findOne({
              where: { universal_id: cloudSummary.user_universal_id },
            });
            if (!localUser) {
              throw new Error(
                `Local user with universal_id ${cloudSummary.user_universal_id} not found. Ensure users are synced first.`,
              );
            }

            const existingSummary = await localSummaryRepo.findOne({
              where: {
                user_id: localUser.id,
                deep_topic_id: cloudSummary.deep_topic_id,
              },
            });

            if (existingSummary) {
              if (
                new Date(cloudSummary.updated_at) >
                new Date(existingSummary.updated_at)
              ) {
                await localSummaryRepo.update(
                  {
                    user_id: localUser.id,
                    deep_topic_id: cloudSummary.deep_topic_id,
                  },
                  {
                    universal_id: cloudSummary.universal_id,
                    deep_topic_name: cloudSummary.deep_topic_name,
                    summary: cloudSummary.summary,
                    verdict_summary: cloudSummary.verdict_summary,
                    verdict_score: cloudSummary.verdict_score,
                    sync_status: 'synced',
                    updated_at: cloudSummary.updated_at
                      ? new Date(cloudSummary.updated_at)
                      : new Date(),
                  },
                );
              }
            } else {
              const localSummary = localSummaryRepo.create({
                user_id: localUser.id,
                universal_id: cloudSummary.universal_id,
                school_id: cloudSummary.school_id,
                deep_topic_id: cloudSummary.deep_topic_id,
                deep_topic_name: cloudSummary.deep_topic_name,
                summary: cloudSummary.summary,
                verdict_summary: cloudSummary.verdict_summary,
                verdict_score: cloudSummary.verdict_score,
                sync_status: 'synced',
                created_at: cloudSummary.created_at
                  ? new Date(cloudSummary.created_at)
                  : new Date(),
                updated_at: cloudSummary.updated_at
                  ? new Date(cloudSummary.updated_at)
                  : new Date(),
              });
              await localSummaryRepo.save(localSummary);
            }

            result.processedRecords++;
          } catch (error) {
            result.failedRecords++;
            const errorMsg = `Failed to sync user deep topic summary ${cloudSummary.id}: ${error.message}`;
            this.logger.error(errorMsg);
            result.errors.push(errorMsg);
          }
        }

        offset += batchSize;
        await this.updateJobProgress(
          result.processedRecords,
          cloudSummaries.length,
        );
      }

      await this.updateSyncMetadata();

      this.logger.log(
        `User deep topic summary pull completed: ${result.processedRecords} processed, ${result.failedRecords} failed`,
      );
    } catch (error) {
      this.logger.error(
        `User deep topic summary pull failed: ${error.message}`,
        error.stack,
      );
      result.errors.push(error.message);
      throw error;
    }

    return result;
  }
}
