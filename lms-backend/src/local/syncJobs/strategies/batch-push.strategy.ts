import { Logger } from '@nestjs/common';
import { BaseSyncStrategy, PushResult, PullResult, sentVersion } from './base-sync-strategy';
import { Batch as LocalBatch } from '../../../database/entities/local/batch.entity';

export class BatchPushStrategy extends BaseSyncStrategy {
  private readonly logger = new Logger(BatchPushStrategy.name);

  getEntityName(): string {
    return 'BATCHES';
  }

  async pullFromCloud(): Promise<PullResult> {
    throw new Error('Pull operation not supported in BatchPushStrategy');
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
        `Starting batch push (via API) from local to cloud for school: ${this.context.schoolId}`,
      );

      const localBatchRepo =
        this.context.localDataSource.getRepository(LocalBatch);

      const queryBuilder = localBatchRepo
        .createQueryBuilder('batch')
        .withDeleted() // the cloud must learn about deletions too
        .leftJoinAndSelect('batch.school', 'school')
        .where('batch.school_id = :schoolId', {
          schoolId: this.context.schoolId,
        });

      if (this.context.syncMetadata?.last_local_push_at) {
        queryBuilder.andWhere(
          '(batch.sync_status = :pendingStatus OR (batch.updated_at > :lastSync AND batch.sync_status != :syncedStatus))',
          {
            pendingStatus: 'pending',
            syncedStatus: 'synced',
            lastSync: this.context.syncMetadata.last_local_push_at,
          },
        );
      } else {
        queryBuilder.andWhere('batch.sync_status != :syncedStatus', {
          syncedStatus: 'synced',
        });
      }

      const localBatches = await queryBuilder.getMany();
      result.totalRecords = localBatches.length;

      this.logger.log(`Found ${localBatches.length} batches to push to cloud`);

      if (localBatches.length === 0) {
        this.logger.log('No batches to push. Skipping.');
        await this.updatePushSyncMetadata();
        return result;
      }

      let offset = 0;
      const batchSize = this.context.batchSize;

      while (offset < localBatches.length) {
        const batchSlice = localBatches.slice(offset, offset + batchSize);
        const payload = batchSlice.map((b) => ({
          id: b.id,
          universal_id: b.universal_id,
          name: b.name,
          school_id: b.school_id,
          updated_at: b.updated_at,
          created_at: b.created_at,
          ...(b.deleted_at ? { deleted_at: b.deleted_at } : {}),
        }));

        const apiRes = await this.context.cloudApiService.pushBatches(payload);
        result.processedRecords += apiRes.processedCount;
        result.failedRecords += apiRes.failedCount;
        if (apiRes.errors?.length) {
          result.errors.push(...apiRes.errors);
        }

        const failedIds = new Set(
          (apiRes.errors ?? [])
            .map((e) => e.match(/^batch ([^\s:]+)/)?.[1])
            .filter(Boolean),
        );

        for (const b of batchSlice) {
          if (!failedIds.has(b.universal_id)) {
            await localBatchRepo.update(sentVersion(b.id, b.updated_at), {
              sync_status: 'synced',
              updated_at: () => 'updated_at',
            });
          }
        }

        offset += batchSize;
        await this.updatePushJobProgress(
          result.processedRecords,
          localBatches.length,
        );
        this.logger.log(
          `Progress: ${result.processedRecords}/${localBatches.length} batches`,
        );
      }

      await this.updatePushSyncMetadata();

      this.logger.log(
        `Batch push completed: ${result.processedRecords} processed, ${result.failedRecords} failed`,
      );
    } catch (error) {
      this.logger.error(`Batch push failed: ${error.message}`, error.stack);
      result.errors.push(error.message);
      throw error;
    }

    return result;
  }
}
