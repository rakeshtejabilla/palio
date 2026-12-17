import { Injectable, Logger, Inject, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { SyncJob } from '../../database/entities/local/sync-job.entity';
import { SyncMetadata } from '../../database/entities/local/sync-metadata.entity';
import { SyncDirection } from './enums/sync-direction.enum';
import { SyncStatus } from './enums/sync-status.enum';
import { SyncEntity } from './enums/sync-entity.enum';
import { StartPullSyncInput } from './dto/start-pull-sync.input';
import { SchoolPullStrategy } from './strategies/school-pull.strategy';
import { UserPullStrategy } from './strategies/user-pull.strategy';
import { UserPushStrategy } from './strategies/user-push.strategy';
import { UserClassEnrollmentPushStrategy } from './strategies/user-class-enrollment-push.strategy';
import {
  BaseSyncStrategy,
  SyncStrategyContext,
} from './strategies/base-sync-strategy';
import { UserQuestionStatsPushStrategy } from './strategies/user-question-stats-push.strategy';
import { UserQuestionStatsPullStrategy } from './strategies/user-question-stats-pull.strategy';
import { UserDeepTopicSummaryPullStrategy } from './strategies/user-deep-topic-summary-pull.strategy';
import { BatchPushStrategy } from './strategies/batch-push.strategy';
import { BatchPullStrategy } from './strategies/batch-pull.strategy';
import { UserBatchEnrollmentPushStrategy } from './strategies/user-batch-enrollment-push.strategy';
import { UserBatchEnrollmentPullStrategy } from './strategies/user-batch-enrollment-pull.strategy';
import { UserClassEnrollmentPullStrategy } from './strategies/user-class-enrollment-pull.strategy';
import { CurriculumPullStrategy } from './strategies/curriculum-pull.strategy';
import { CloudAPIService } from '../../common/services/cloud-api.service';

@Injectable()
export class SyncService {
  private readonly logger = new Logger(SyncService.name);

  // One sync at a time: automatic and clicked syncs must not overlap
  private queue: Promise<unknown> = Promise.resolve();

  constructor(
    @InjectRepository(SyncJob, 'local')
    private syncJobRepository: Repository<SyncJob>,
    @InjectRepository(SyncMetadata, 'local')
    private syncMetadataRepository: Repository<SyncMetadata>,
    @Inject('LOCAL_DATA_SOURCE')
    private localDataSource: DataSource,
  ) {}

  private exclusive<T>(run: () => Promise<T>): Promise<T> {
    const result = this.queue.then(run);
    this.queue = result.catch(() => undefined);
    return result;
  }

  private createCloudApiService(userToken?: string): CloudAPIService {
    const cloudServerUrl = process.env.CLOUD_SERVER_URL;
    if (!cloudServerUrl) {
      throw new Error('CLOUD_SERVER_URL is not configured');
    }
    if (!userToken) {
      throw new Error('Authentication token is required for cloud API sync');
    }
    return new CloudAPIService({
      cloudServerUrl,
      userToken,
      timeout: 60000,
    });
  }

  /**
   * Pull data from cloud database to local database
   * School ID and User ID are extracted from the bearer token
   */
  async pullDataFromCloud(
    input: StartPullSyncInput,
    schoolId: string,
    userId: string, // Changed from number to string (UUID)
    userRole: string,
    initiatedFrom: 'cloud' | 'local',
    userToken?: string,
  ): Promise<SyncJob> {
    this.logger.log(
      `Starting PULL sync for entities: ${input.entities.join(', ')} by user ${userId} (${userRole}) from ${initiatedFrom} for school ${schoolId}`,
    );

    // Create sync job
    const syncJob = this.syncJobRepository.create({
      school_id: schoolId,
      initiated_by_user_id: userId,
      initiated_by_role: userRole,
      initiated_from: initiatedFrom,
      direction: SyncDirection.PULL,
      status: SyncStatus.PENDING,
      current_step: `Preparing to pull ${input.entities.join(', ')}`,
    });

    await this.syncJobRepository.save(syncJob);

    // Execute sync asynchronously for all entities
    this.exclusive(() =>
      this.executePullSync(syncJob, input, schoolId, userToken),
    ).catch((error) => {
      this.logger.error(`Pull sync failed: ${error.message}`, error.stack);
    });

    return syncJob;
  }

  /**
   * Push data from local database to cloud database
   * School ID and User ID are extracted from the bearer token
   */
  async pushDataToCloud(
    input: StartPullSyncInput,
    schoolId: string,
    userId: string,
    userRole: string,
    initiatedFrom: 'cloud' | 'local',
    userToken?: string,
  ): Promise<SyncJob> {
    this.logger.log(
      `Starting PUSH sync for entities: ${input.entities.join(', ')} by user ${userId} (${userRole}) from ${initiatedFrom} for school ${schoolId}`,
    );

    // Create sync job
    const syncJob = this.syncJobRepository.create({
      school_id: schoolId,
      initiated_by_user_id: userId,
      initiated_by_role: userRole,
      initiated_from: initiatedFrom,
      direction: SyncDirection.PUSH,
      status: SyncStatus.PENDING,
      current_step: `Preparing to push ${input.entities.join(', ')}`,
    });

    await this.syncJobRepository.save(syncJob);

    // Execute sync asynchronously for all entities
    this.exclusive(() =>
      this.executePushSync(syncJob, input, schoolId, userToken, true),
    ).catch((error) => {
      this.logger.error(`Push sync failed: ${error.message}`, error.stack);
    });

    return syncJob;
  }

  private async getOrCreateSyncMetadata(
    schoolId: string,
    entityName: SyncEntity,
  ): Promise<SyncMetadata> {
    let syncMetadata = await this.syncMetadataRepository.findOne({
      where: {
        school_id: schoolId,
        entity_name: entityName,
      },
    });

    if (!syncMetadata) {
      syncMetadata = this.syncMetadataRepository.create({
        school_id: schoolId,
        entity_name: entityName,
      });
      await this.syncMetadataRepository.save(syncMetadata);
    }

    return syncMetadata;
  }

  /**
   * Push any pending local changes to cloud before pulling,
   * so unpushed local edits are not overwritten by cloud state.
   */
  private async pushPendingBeforePull(
    syncJob: SyncJob,
    schoolId: string,
    batchSize: number,
    userToken?: string,
  ): Promise<string[]> {
    const prePushEntities = [
      SyncEntity.BATCHES,
      SyncEntity.USERS,
      SyncEntity.USER_BATCH_ENROLLMENTS,
      SyncEntity.USER_CLASS_ENROLLMENTS,
      SyncEntity.USER_QUESTION_STATS,
    ];
    const errors: string[] = [];
    const cloudApiService = this.createCloudApiService(userToken);

    this.logger.log(
      `Pre-pull push: checking pending local changes for school ${schoolId}`,
    );

    for (const entityName of prePushEntities) {
      try {
        await this.syncJobRepository.update(syncJob.id, {
          current_step: `Pushing pending ${entityName} before pull`,
        });

        const syncMetadata = await this.getOrCreateSyncMetadata(
          schoolId,
          entityName,
        );
        const context: SyncStrategyContext = {
          cloudApiService,
          localDataSource: this.localDataSource,
          syncJob,
          syncMetadata,
          batchSize,
          schoolId,
          userToken,
        };

        const strategy = this.getPushStrategyForEntity(entityName, context);
        const res = await strategy.pushToCloud();
        if (res.processedRecords > 0 || res.failedRecords > 0) {
          this.logger.log(
            `Pre-pull push ${entityName}: ${res.processedRecords}/${res.totalRecords} records`,
          );
        }
        if (res.errors?.length) {
          errors.push(...res.errors);
        }
      } catch (err) {
        this.logger.warn(
          `Pre-pull push skipped/failed for ${entityName}: ${err.message}`,
        );
        errors.push(`pre-push ${entityName}: ${err.message}`);
      }
    }

    return errors;
  }

  /**
   * Execute the actual pull sync operation for multiple entities
   */
  private async executePullSync(
    syncJob: SyncJob,
    input: StartPullSyncInput,
    schoolId: string,
    userToken?: string,
  ): Promise<void> {
    try {
      // Update job status to RUNNING
      await this.syncJobRepository.update(syncJob.id, {
        status: SyncStatus.RUNNING,
        started_at: new Date(),
        current_step: `Pushing pending local changes before pulling ${input.entities.join(', ')}`,
      });

      let totalRecords = 0;
      let processedRecords = 0;
      let totalBatches = 0;
      let processedBatches = 0;
      const allErrors: string[] = [];
      const notices: string[] = [];

      // Auto-push any pending local changes before pulling from cloud
      let prePushErrors = await this.pushPendingBeforePull(
        syncJob,
        schoolId,
        input.batchSize || 100,
        userToken,
      );

      // Order entities based on dependencies for pull operations
      const orderedEntities = this.orderEntitiesForPull(input.entities);

      // Process each entity sequentially in correct order
      for (const entityName of orderedEntities) {
        try {
          this.logger.log(`Processing entity: ${entityName}`);

          await this.syncJobRepository.update(syncJob.id, {
            current_step: `Pulling ${entityName} from cloud`,
          });

          const syncMetadata = await this.getOrCreateSyncMetadata(
            schoolId,
            entityName,
          );

          // Create strategy context - use CloudAPIService (HTTP GraphQL) instead of direct DB
          const cloudApiService = this.createCloudApiService(userToken);
          const context: SyncStrategyContext = {
            cloudApiService,
            localDataSource: this.localDataSource,
            syncJob,
            syncMetadata,
            batchSize: input.batchSize || 100,
            schoolId,
            userToken,
          };

          // Get appropriate strategy based on entity
          const strategy = this.getStrategyForEntity(entityName, context);

          // Execute pull
          const result = await strategy.pullFromCloud();

          // Add logging to verify the values returned by the strategy
          this.logger.debug(
            `Entity: ${entityName}, Total Records: ${result.totalRecords}, Processed Records: ${result.processedRecords}`,
          );

          totalRecords += result.totalRecords;
          processedRecords += result.processedRecords;
          totalBatches += Math.ceil(result.totalRecords / context.batchSize);
          processedBatches += Math.ceil(
            result.processedRecords / context.batchSize,
          );
          allErrors.push(...result.errors);
          notices.push(...(result.notices ?? []));

          // Update progress after each entity
          const progressPercentage =
            totalRecords > 0 ? (processedRecords / totalRecords) * 100 : 0;
          await this.syncJobRepository.update(syncJob.id, {
            progress_percentage: progressPercentage,
          });

          this.logger.log(
            `Completed ${entityName}: ${result.processedRecords}/${result.totalRecords} records`,
          );
        } catch (error) {
          this.logger.error(
            `Failed to sync entity ${entityName}: ${error.message}`,
          );
          allErrors.push(`${entityName}: ${error.message}`);
        }
      }

      // Users who got a new login ID were refused above: send them now
      if (notices.length) {
        prePushErrors = await this.pushPendingBeforePull(
          syncJob,
          schoolId,
          input.batchSize || 100,
          userToken,
        );
      }
      allErrors.unshift(...prePushErrors);

      // Update job as completed
      await this.syncJobRepository.update(syncJob.id, {
        status: SyncStatus.COMPLETED,
        completed_at: new Date(),
        current_step: ['Completed', ...notices].join('. '),
        cloud_to_local_total_records: totalRecords,
        cloud_to_local_processed_records: processedRecords,
        cloud_to_local_total_batches: totalBatches,
        cloud_to_local_processed_batches: processedBatches,
        progress_percentage: 100,
        error_message: allErrors.length > 0 ? allErrors.join('; ') : null,
      });

      this.logger.log(
        `Pull sync completed successfully: ${processedRecords}/${totalRecords} records`,
      );
    } catch (error) {
      this.logger.error(`Pull sync execution failed: ${error.message}`);

      // Update job as failed
      await this.syncJobRepository.update(syncJob.id, {
        status: SyncStatus.FAILED,
        completed_at: new Date(),
        error_message: error.message,
      });

      throw error;
    }
  }

  /**
   * Execute the actual push sync operation for multiple entities
   */
  private async executePushSync(
    syncJob: SyncJob,
    input: StartPullSyncInput,
    schoolId: string,
    userToken: string | undefined,
    analyse: boolean,
  ): Promise<void> {
    try {
      // Update job status to RUNNING
      await this.syncJobRepository.update(syncJob.id, {
        status: SyncStatus.RUNNING,
        started_at: new Date(),
        current_step: `Pushing ${input.entities.join(', ')} to cloud`,
      });

      let totalRecords = 0;
      let processedRecords = 0;
      let totalBatches = 0;
      let processedBatches = 0;
      const allErrors: string[] = [];

      // Order entities based on dependencies for push operations
      const orderedEntities = this.orderEntitiesForPush(input.entities);

      // Process each entity sequentially in correct order
      for (const entityName of orderedEntities) {
        try {
          this.logger.log(`Processing entity: ${entityName}`);

          await this.syncJobRepository.update(syncJob.id, {
            current_step: `Pushing ${entityName} to cloud`,
          });

          // Get or create sync metadata for this entity
          let syncMetadata = await this.syncMetadataRepository.findOne({
            where: {
              school_id: schoolId,
              entity_name: entityName,
            },
          });

          if (!syncMetadata) {
            syncMetadata = this.syncMetadataRepository.create({
              school_id: schoolId,
              entity_name: entityName,
            });
            await this.syncMetadataRepository.save(syncMetadata);
          }

          // Create strategy context - use CloudAPIService (HTTP GraphQL) instead of direct DB
          const cloudApiService = this.createCloudApiService(userToken);
          const context: SyncStrategyContext = {
            cloudApiService,
            localDataSource: this.localDataSource,
            syncJob,
            syncMetadata,
            batchSize: input.batchSize || 100,
            schoolId,
            userToken,
          };

          // Get appropriate push strategy based on entity
          const strategy = this.getPushStrategyForEntity(entityName, context);

          // Execute push
          const result = await strategy.pushToCloud();

          // Add logging to verify the values returned by the strategy
          this.logger.debug(
            `Entity: ${entityName}, Total Records: ${result.totalRecords}, Processed Records: ${result.processedRecords}`,
          );

          totalRecords += result.totalRecords;
          processedRecords += result.processedRecords;
          totalBatches += Math.ceil(result.totalRecords / context.batchSize);
          processedBatches += Math.ceil(
            result.processedRecords / context.batchSize,
          );
          allErrors.push(...result.errors);

          // Update progress after each entity
          const progressPercentage = (processedRecords / totalRecords) * 100;
          await this.syncJobRepository.update(syncJob.id, {
            progress_percentage: progressPercentage,
            total_records: totalRecords,
            total_batches: totalBatches,
          });

          this.logger.log(
            `Completed ${entityName}: ${result.processedRecords}/${result.totalRecords} records`,
          );
        } catch (error) {
          this.logger.error(
            `Failed to sync entity ${entityName}: ${error.message}`,
          );
          allErrors.push(`${entityName}: ${error.message}`);
        }
      }

      // Automatic pushes only store the answers; a click also analyses them
      let step = 'Completed';
      if (analyse) {
        try {
          const count =
            await this.createCloudApiService(userToken).startAnalysis();
          step = count
            ? `Completed. ${count} answer(s) sent for analysis. Click Pull in a few minutes to see the result.`
            : 'Completed. All answers are already analysed or being analysed.';
        } catch (err) {
          allErrors.push(`Analysis could not be started: ${err.message}`);
        }
      }

      // Update job as completed
      await this.syncJobRepository.update(syncJob.id, {
        status: SyncStatus.COMPLETED,
        completed_at: new Date(),
        current_step: step,
        total_records: totalRecords,
        total_batches: totalBatches,
        local_to_cloud_total_records: totalRecords,
        local_to_cloud_processed_records: processedRecords,
        local_to_cloud_total_batches: totalBatches,
        local_to_cloud_processed_batches: processedBatches,
        progress_percentage: 100,
        error_message: allErrors.length > 0 ? allErrors.join('; ') : null,
      });

      try {
        await this.createCloudApiService(userToken).reportPushFinished(
          allErrors.length > 0 ? allErrors.join('; ').slice(0, 500) : undefined,
        );
      } catch (err) {
        this.logger.warn(`Could not report the push: ${err.message}`);
      }

      this.logger.log(
        `Push sync completed successfully: ${processedRecords}/${totalRecords} records`,
      );
    } catch (error) {
      this.logger.error(`Push sync execution failed: ${error.message}`);

      // Update job as failed
      await this.syncJobRepository.update(syncJob.id, {
        status: SyncStatus.FAILED,
        completed_at: new Date(),
        error_message: error.message,
      });

      throw error;
    }
  }

  /**
   * Get the appropriate sync strategy for an entity
   */
  /**
   * Synchronously restore all school entities from cloud to a fresh local DB.
   * Used during first-time login bootstrap on a new local machine.
   */
  async runFullRestoreFromCloud(
    schoolId: string,
    userId: string,
    userRole: string,
    userToken: string,
  ): Promise<SyncJob> {
    const allEntities: SyncEntity[] = [
      SyncEntity.SCHOOLS,
      SyncEntity.CURRICULUM,
      SyncEntity.BATCHES,
      SyncEntity.USERS,
      SyncEntity.USER_BATCH_ENROLLMENTS,
      SyncEntity.USER_CLASS_ENROLLMENTS,
      SyncEntity.USER_QUESTION_STATS,
      SyncEntity.USER_DEEP_TOPIC_SUMMARY,
    ];

    const syncJob = this.syncJobRepository.create({
      school_id: schoolId,
      initiated_by_user_id: userId,
      initiated_by_role: userRole,
      initiated_from: 'cloud',
      direction: SyncDirection.PULL,
      status: SyncStatus.PENDING,
      current_step: 'Restoring full school data from cloud',
    });
    await this.syncJobRepository.save(syncJob);

    await this.exclusive(() =>
      this.executePullSync(
        syncJob,
        { entities: allEntities, batchSize: 100 },
        schoolId,
        userToken,
      ),
    );

    return syncJob;
  }

  /**
   * Run a Pull/Push that nobody clicked here (requested on the cloud site, or
   * automatic) and wait for the result
   */
  async runAndWait(
    direction: SyncDirection,
    entities: SyncEntity[],
    session: {
      schoolId: string;
      userId: string;
      role: string;
      token: string;
    },
    options: { step: string; from: 'cloud' | 'local'; analyse: boolean },
  ): Promise<SyncJob> {
    const { schoolId, token } = session;
    const isPush = direction === SyncDirection.PUSH;
    const syncJob = await this.syncJobRepository.save(
      this.syncJobRepository.create({
        school_id: schoolId,
        initiated_by_user_id: session.userId,
        initiated_by_role: session.role,
        initiated_from: options.from,
        direction: isPush ? SyncDirection.PUSH : SyncDirection.PULL,
        status: SyncStatus.PENDING,
        current_step: options.step,
      }),
    );
    const input = { entities, batchSize: 100 };
    await this.exclusive(() =>
      isPush
        ? this.executePushSync(
            syncJob,
            input,
            schoolId,
            token,
            options.analyse,
          )
        : this.executePullSync(syncJob, input, schoolId, token),
    );
    return this.syncJobRepository.findOneByOrFail({ id: syncJob.id });
  }

  private getStrategyForEntity(
    entityName: SyncEntity,
    context: SyncStrategyContext,
  ): BaseSyncStrategy {
    switch (entityName) {
      case SyncEntity.SCHOOLS:
        return new SchoolPullStrategy(context);
      case SyncEntity.CURRICULUM:
        return new CurriculumPullStrategy(context);
      case SyncEntity.BATCHES:
        return new BatchPullStrategy(context);
      case SyncEntity.USERS:
        return new UserPullStrategy(context);
      case SyncEntity.USER_BATCH_ENROLLMENTS:
        return new UserBatchEnrollmentPullStrategy(context);
      case SyncEntity.USER_CLASS_ENROLLMENTS:
        return new UserClassEnrollmentPullStrategy(context);
      case SyncEntity.USER_QUESTION_STATS:
        return new UserQuestionStatsPullStrategy(context);
      case SyncEntity.USER_DEEP_TOPIC_SUMMARY:
        return new UserDeepTopicSummaryPullStrategy(context);
      default:
        throw new Error(`Unknown entity: ${entityName}`);
    }
  }

  /**
   * Get the appropriate push strategy for an entity
   */
  private getPushStrategyForEntity(
    entityName: SyncEntity,
    context: SyncStrategyContext,
  ): BaseSyncStrategy {
    switch (entityName) {
      case SyncEntity.USERS:
        return new UserPushStrategy(context);
      case SyncEntity.BATCHES:
        return new BatchPushStrategy(context);
      case SyncEntity.USER_CLASS_ENROLLMENTS:
        return new UserClassEnrollmentPushStrategy(context);
      case SyncEntity.USER_BATCH_ENROLLMENTS:
        return new UserBatchEnrollmentPushStrategy(context);
      case SyncEntity.USER_QUESTION_STATS:
        return new UserQuestionStatsPushStrategy(context);
      case SyncEntity.SCHOOLS:
        throw new Error('School push strategy not yet implemented');
      default:
        throw new Error(`Unknown entity: ${entityName}`);
    }
  }

  /**
   * Get sync job by ID
   */
  async getSyncJob(jobId: string): Promise<SyncJob> {
    const job = await this.syncJobRepository.findOne({
      where: { id: jobId },
    });

    if (!job) {
      throw new NotFoundException(`Sync job with ID ${jobId} not found`);
    }

    return job;
  }

  /**
   * Get all sync jobs for a school
   */
  async getSyncJobsBySchool(schoolId: string): Promise<SyncJob[]> {
    return this.syncJobRepository.find({
      where: { school_id: schoolId },
      order: { created_at: 'DESC' },
    });
  }

  /** Login IDs that had to change in the last week */
  async getRecentNotices(schoolId: string): Promise<string[]> {
    const jobs = await this.syncJobRepository
      .createQueryBuilder('job')
      .where('job.school_id = :schoolId', { schoolId })
      .andWhere(`job.current_step LIKE 'Completed. Login ID changed:%'`)
      .andWhere(`job.completed_at > NOW() - INTERVAL '7 days'`)
      .orderBy('job.created_at', 'DESC')
      .getMany();
    return jobs.map((job) => job.current_step!.replace('Completed. ', ''));
  }

  /**
   * Get recent sync jobs
   */
  async getRecentSyncJobs(limit: number = 10): Promise<SyncJob[]> {
    return this.syncJobRepository.find({
      order: { created_at: 'DESC' },
      take: limit,
    });
  }

  /**
   * Order entities for pull operations (cloud to local)
   * Dependencies: SCHOOLS -> BATCHES -> USERS -> USER_BATCH_ENROLLMENTS -> USER_CLASS_ENROLLMENTS -> USER_QUESTION_STATS -> USER_DEEP_TOPIC_SUMMARY
   */
  private orderEntitiesForPull(entities: SyncEntity[]): SyncEntity[] {
    const pullOrder = [
      SyncEntity.SCHOOLS,
      SyncEntity.CURRICULUM,
      SyncEntity.BATCHES,
      SyncEntity.USERS,
      SyncEntity.USER_BATCH_ENROLLMENTS,
      SyncEntity.USER_CLASS_ENROLLMENTS,
      SyncEntity.USER_QUESTION_STATS,
      SyncEntity.USER_DEEP_TOPIC_SUMMARY,
    ];

    // Filter and order based on requested entities
    const orderedEntities = pullOrder.filter((entity) =>
      entities.includes(entity),
    );

    // Append any unlisted requested entities
    for (const e of entities) {
      if (!orderedEntities.includes(e)) {
        orderedEntities.push(e);
      }
    }

    this.logger.log(`Original entity order: ${entities.join(', ')}`);
    this.logger.log(`Ordered entity sequence: ${orderedEntities.join(', ')}`);

    return orderedEntities;
  }

  /**
   * Order entities for push operations (local to cloud)
   * Dependencies: SCHOOLS -> BATCHES -> USERS -> USER_BATCH_ENROLLMENTS -> USER_CLASS_ENROLLMENTS -> USER_QUESTION_STATS -> USER_DEEP_TOPIC_SUMMARY
   */
  private orderEntitiesForPush(entities: SyncEntity[]): SyncEntity[] {
    const pushOrder = [
      SyncEntity.SCHOOLS,
      SyncEntity.BATCHES,
      SyncEntity.USERS,
      SyncEntity.USER_BATCH_ENROLLMENTS,
      SyncEntity.USER_CLASS_ENROLLMENTS,
      SyncEntity.USER_QUESTION_STATS,
      SyncEntity.USER_DEEP_TOPIC_SUMMARY,
    ];

    // Filter and order based on requested entities
    const orderedEntities = pushOrder.filter((entity) =>
      entities.includes(entity),
    );

    this.logger.log(`Original entity order: ${entities.join(', ')}`);
    this.logger.log(`Ordered entity sequence: ${orderedEntities.join(', ')}`);

    return orderedEntities;
  }
}
