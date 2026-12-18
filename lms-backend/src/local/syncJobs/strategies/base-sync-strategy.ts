import { Logger } from '@nestjs/common';
import { DataSource, Raw } from 'typeorm';
import { SyncJob } from '../../../database/entities/local/sync-job.entity';
import { SyncMetadata } from '../../../database/entities/local/sync-metadata.entity';
import {
  CloudAPIService,
  PulledEntity,
  PulledRecord,
} from '../../../common/services/cloud-api.service';

/**
 * Where-clause for marking a pushed row as synced: only if it was not
 * changed after it was read for the push. Otherwise a change made while the
 * push was running (for example a promotion during an automatic push) would
 * be marked synced and never reach the cloud. The 1 ms margin covers the
 * microseconds Postgres keeps but JavaScript dates drop.
 */
export function sentVersion(id: string, updatedAt?: Date | null) {
  if (!updatedAt) return { id };
  return {
    id,
    updated_at: Raw(
      (col) => `(${col} IS NULL OR ${col} < :sentAt::timestamp + interval '1 millisecond')`,
      { sentAt: updatedAt },
    ),
  };
}

export interface PullResult {
  totalRecords: number;
  processedRecords: number;
  failedRecords: number;
  errors: string[];
  notices?: string[]; // what the admin should know, though nothing failed
}

export interface PushResult {
  totalRecords: number;
  processedRecords: number;
  failedRecords: number;
  errors: string[];
}

export interface SyncStrategyContext {
  cloudDataSource?: DataSource;
  cloudApiService: CloudAPIService;
  localDataSource: DataSource;
  syncJob: SyncJob;
  syncMetadata: SyncMetadata;
  batchSize: number;
  schoolId: string;
  userToken?: string; // JWT token of the user who initiated the sync
}

export abstract class BaseSyncStrategy {
  constructor(protected context: SyncStrategyContext) {}

  /**
   * Pull data from cloud database to local database
   * Must preserve cloud IDs when inserting/updating in local DB
   */
  abstract pullFromCloud?(): Promise<PullResult>;

  /**
   * Push data from local database to cloud database
   * Must preserve local universal_ids when inserting/updating in cloud DB
   */
  abstract pushToCloud?(): Promise<PushResult>;

  /**
   * Get the entity name this strategy handles
   */
  abstract getEntityName(): string;

  /**
   * Update sync job progress for pull operations
   */
  protected async updateJobProgress(
    processedRecords: number,
    totalRecords: number,
  ): Promise<void> {
    const progressPercentage =
      totalRecords > 0 ? (processedRecords / totalRecords) * 100 : 0;

    await this.context.localDataSource
      .getRepository(SyncJob)
      .update(this.context.syncJob.id, {
        cloud_to_local_processed_records: processedRecords,
        cloud_to_local_total_records: totalRecords,
        progress_percentage: progressPercentage,
      });
  }

  /**
   * Update sync job progress for push operations
   */
  protected async updatePushJobProgress(
    processedRecords: number,
    totalRecords: number,
  ): Promise<void> {
    const progressPercentage =
      totalRecords > 0 ? (processedRecords / totalRecords) * 100 : 0;

    await this.context.localDataSource
      .getRepository(SyncJob)
      .update(this.context.syncJob.id, {
        local_to_cloud_processed_records: processedRecords,
        local_to_cloud_total_records: totalRecords,
        progress_percentage: progressPercentage,
      });
  }

  /**
   * Update sync metadata with last pull timestamp
   */
  protected async updateSyncMetadata(): Promise<void> {
    await this.context.localDataSource
      .getRepository(SyncMetadata)
      .update(this.context.syncMetadata.id, {
        last_cloud_pull_at: new Date(),
      });
  }

  /**
   * Tell the cloud these records are stored here, so it stops sending them.
   * Failed records are not acknowledged and come again with the next pull.
   */
  protected async acknowledgePull(
    entity: PulledEntity,
    records: PulledRecord[],
  ): Promise<void> {
    if (!records.length) return;
    try {
      for (let i = 0; i < records.length; i += 500) {
        await this.context.cloudApiService.acknowledgePull(
          entity,
          records.slice(i, i + 500),
        );
      }
    } catch (err) {
      // Not fatal: the same records are simply pulled again next time
      new Logger(BaseSyncStrategy.name).warn(
        `Could not acknowledge ${entity}: ${err.message}`,
      );
    }
  }

  /**
   * Update sync metadata with last push timestamp
   */
  protected async updatePushSyncMetadata(): Promise<void> {
    await this.context.localDataSource
      .getRepository(SyncMetadata)
      .update(this.context.syncMetadata.id, {
        last_local_push_at: new Date(),
      });
  }
}
