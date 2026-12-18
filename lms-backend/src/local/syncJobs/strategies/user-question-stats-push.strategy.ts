import { Logger } from '@nestjs/common';
import { BaseSyncStrategy, PushResult, sentVersion } from './base-sync-strategy';
import { LocalUserQuestionStats } from '../../../database/entities/local/user-question-stats.entity';
import { User as LocalUser } from '../../../database/entities/local/user.entity';

export class UserQuestionStatsPushStrategy extends BaseSyncStrategy {
  private readonly logger = new Logger(UserQuestionStatsPushStrategy.name);

  getEntityName(): string {
    return 'USER_QUESTION_STATS';
  }

  async pullFromCloud(): Promise<any> {
    throw new Error(
      'Pull operation not supported in UserQuestionStatsPushStrategy',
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
        `Starting user question stats push (via API) from local to cloud for school: ${this.context.schoolId}`,
      );

      const localStatsRepo = this.context.localDataSource.getRepository(
        LocalUserQuestionStats,
      );
      const localUserRepo =
        this.context.localDataSource.getRepository(LocalUser);

      const queryBuilder = localStatsRepo
        .createQueryBuilder('stats')
        .where('stats.school_id = :schoolId', {
          schoolId: this.context.schoolId,
        });

      if (this.context.syncMetadata?.last_local_push_at) {
        queryBuilder.andWhere(
          '(stats.sync_status = :pendingStatus OR (stats.updated_at > :lastSync AND stats.sync_status != :syncedStatus))',
          {
            pendingStatus: 'pending',
            syncedStatus: 'synced',
            lastSync: this.context.syncMetadata.last_local_push_at,
          },
        );
      } else {
        queryBuilder.andWhere('stats.sync_status != :syncedStatus', {
          syncedStatus: 'synced',
        });
      }

      const localStats = await queryBuilder.getMany();
      result.totalRecords = localStats.length;
      this.logger.log(
        `Found ${localStats.length} user question stats to push to cloud`,
      );

      if (localStats.length === 0) {
        await this.updatePushSyncMetadata();
        return result;
      }

      const validRecords: Array<{ entity: LocalUserQuestionStats; payload: any }> = [];

      for (const stat of localStats) {
        try {
          const localUser = await localUserRepo.findOne({
            where: { id: stat.user_id },
          });
          if (!localUser || !localUser.universal_id) {
            throw new Error(
              `Local user ${stat.user_id} not found or has no universal_id. Please sync users first.`,
            );
          }

          validRecords.push({
            entity: stat,
            payload: {
              id: stat.id,
              universal_id: stat.universal_id,
              user_universal_id: localUser.universal_id,
              school_id: stat.school_id,
              batch_id: stat.batch_id,
              blooms_id: stat.blooms_id,
              deep_topic_id: stat.deep_topic_id,
              practice_question_id: stat.practice_question_id,
              metadata: stat.metadata,
              verdict: stat.verdict,
              answered_at: stat.answered_at,
              options: stat.options,
              answer: stat.answer,
              selected_answer: stat.selected_answer,
              solution: stat.solution,
              time_taken: stat.time_taken,
              question: stat.question,
              label1: stat.label1,
              label2: stat.label2,
              label3: stat.label3,
              label4: stat.label4,
              deep_topic_name: stat.deep_topic_name,
              updated_at: stat.updated_at,
              created_at: stat.created_at,
            },
          });
        } catch (err) {
          result.failedRecords++;
          result.errors.push(
            `Failed to prepare user question stat ${stat.id}: ${err.message}`,
          );
        }
      }

      let offset = 0;
      const batchSize = this.context.batchSize;

      while (offset < validRecords.length) {
        const slice = validRecords.slice(offset, offset + batchSize);
        const apiRes = await this.context.cloudApiService.pushUserQuestionStats(
          slice.map((s) => s.payload),
        );

        result.processedRecords += apiRes.processedCount;
        result.failedRecords += apiRes.failedCount;
        if (apiRes.errors?.length) {
          result.errors.push(...apiRes.errors);
        }

        if (apiRes.llmTriggered) {
          this.logger.log(
            `LLM analysis triggered on cloud server: ${apiRes.llmJobsQueued ?? 0} jobs queued`,
          );
        }

        const failedIds = new Set(
          (apiRes.errors ?? [])
            .map((e) => e.match(/^question-stat ([^\s:]+)/)?.[1])
            .filter(Boolean),
        );

        for (const item of slice) {
          if (!failedIds.has(item.entity.id)) {
            await localStatsRepo.update(
              sentVersion(item.entity.id, item.entity.updated_at),
              { sync_status: 'synced', updated_at: () => 'updated_at' },
            );
          }
        }

        offset += batchSize;
        await this.updatePushJobProgress(
          result.processedRecords,
          localStats.length,
        );
      }

      await this.updatePushSyncMetadata();
      this.logger.log(
        `User question stats push completed: ${result.processedRecords} processed, ${result.failedRecords} failed`,
      );
    } catch (error) {
      this.logger.error(
        `User question stats push failed: ${error.message}`,
        error.stack,
      );
      result.errors.push(error.message);
      throw error;
    }

    return result;
  }
}
