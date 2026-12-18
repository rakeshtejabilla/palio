import { Logger } from '@nestjs/common';
import { IsNull } from 'typeorm';
import { PulledRecord } from '../../../common/services/cloud-api.service';
import { BaseSyncStrategy, PullResult, PushResult } from './base-sync-strategy';
import { Batch as LocalBatch } from '../../../database/entities/local/batch.entity';
import { LocalUserBatchEnrollment } from '../../../database/entities/local/user-batch-enrollment.entity';
import { School as LocalSchool } from '../../../database/entities/local/school.entity';

export class BatchPullStrategy extends BaseSyncStrategy {
  private readonly logger = new Logger(BatchPullStrategy.name);

  getEntityName(): string {
    return 'BATCHES';
  }

  async pushToCloud(): Promise<PushResult> {
    throw new Error('Push operation not supported in BatchPullStrategy');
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
        `Starting batch pull (via API) from cloud to local for school: ${this.context.schoolId}`,
      );

      const localBatchRepo =
        this.context.localDataSource.getRepository(LocalBatch);
      const localSchoolRepo =
        this.context.localDataSource.getRepository(LocalSchool);

      const localSchool = await localSchoolRepo.findOne({
        where: { id: this.context.schoolId },
      });
      if (!localSchool) {
        throw new Error(
          `School ${this.context.schoolId} not found locally. Sync schools first.`,
        );
      }

      const localBatchCount = await localBatchRepo.count({
        where: { school_id: this.context.schoolId },
        withDeleted: true,
      });

      const apiRes = await this.context.cloudApiService.pullBatches(
        localBatchCount > 0,
        this.context.syncMetadata?.last_cloud_pull_at,
      );

      const cloudBatches = apiRes.batches ?? [];
      result.totalRecords = cloudBatches.length;

      if (cloudBatches.length === 0) {
        this.logger.log('No batches to pull. Skipping.');
        await this.updateSyncMetadata();
        return result;
      }

      const stored: PulledRecord[] = [];
      for (const cb of cloudBatches) {
        try {
          const existing = await localBatchRepo.findOne({
            where: [{ universal_id: cb.universal_id }, { id: cb.id }],
            withDeleted: true,
          });

          if (existing) {
            if (new Date(cb.updated_at) > new Date(existing.updated_at)) {
              await localBatchRepo.update(
                { id: existing.id },
                {
                  name: cb.name,
                  sync_status: 'synced',
                  updated_at: cb.updated_at
                    ? new Date(cb.updated_at)
                    : new Date(),
                  deleted_at: cb.deleted_at ? new Date(cb.deleted_at) : null,
                },
              );
              if (cb.deleted_at) {
                await this.context.localDataSource
                  .getRepository(LocalUserBatchEnrollment)
                  .update(
                    { batch_id: existing.id, deleted_at: IsNull() },
                    { deleted_at: new Date(cb.deleted_at) },
                  );
              }
            }
          } else if (!cb.deleted_at) {
            const newBatch = localBatchRepo.create({
              id: cb.id,
              universal_id: cb.universal_id,
              name: cb.name,
              school_id: this.context.schoolId,
              school: localSchool,
              sync_status: 'synced',
              created_at: cb.created_at ? new Date(cb.created_at) : new Date(),
              updated_at: cb.updated_at ? new Date(cb.updated_at) : new Date(),
            });
            await localBatchRepo.save(newBatch);
          }

          result.processedRecords++;
          stored.push({ id: cb.id, updated_at: cb.updated_at });
        } catch (err) {
          result.failedRecords++;
          result.errors.push(`Failed to pull batch ${cb.id}: ${err.message}`);
        }
      }

      await this.acknowledgePull('BATCHES', stored);
      await this.updateJobProgress(result.processedRecords, cloudBatches.length);
      await this.updateSyncMetadata();
      this.logger.log(
        `Batch pull completed: ${result.processedRecords} processed, ${result.failedRecords} failed`,
      );
    } catch (error) {
      this.logger.error(`Batch pull failed: ${error.message}`, error.stack);
      result.errors.push(error.message);
      throw error;
    }

    return result;
  }
}
