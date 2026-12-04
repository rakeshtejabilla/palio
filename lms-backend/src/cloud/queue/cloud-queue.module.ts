import { Module, DynamicModule } from '@nestjs/common';
import { Logger } from '@nestjs/common';
import { QueueService } from './queue.service';
import { QueueResolver } from './queue.resolver';
import { CommonModule } from '../../common/common.module';
import { redisConfig } from '../../config/redis.config';

// Conditional imports based on server mode
let BullModule: any = null;
let Redis: any = null;

// Only import BullMQ and Redis when not in local server mode
if (process.env.IS_LOCAL_SERVER !== 'true') {
  BullModule = require('@nestjs/bull').BullModule;
  Redis = require('ioredis').default;
}

/**
 * CloudQueueModule - Configures BullMQ for background jobs
 */
@Module({
  providers: [QueueResolver],
  exports: [],
})
export class CloudQueueModule {
  private static readonly logger = new Logger(CloudQueueModule.name);

  static forRoot(hasCloudConnection: boolean = false): DynamicModule {
    const imports: any[] = [CommonModule];
    const providers: any[] = [QueueResolver];
    const exports: any[] = [];

    // Skip Redis entirely when IS_LOCAL_SERVER=true
    const isLocalServer = process.env.IS_LOCAL_SERVER === 'true';
    
    if (hasCloudConnection && !isLocalServer && redisConfig && BullModule) {
      this.logger.log('🚀 CloudQueueModule: BullMQ/Redis enabled');

      if (!redisConfig.host || !redisConfig.port) {
        throw new Error(
          'REDIS_HOST and REDIS_PORT are required. Please set them in the environment variables.',
        );
      }

      this.testRedisConnection(redisConfig);

      // Add BullMQ imports
      imports.push(
        BullModule.forRoot({
          redis: redisConfig,
        }),
        BullModule.registerQueue({
          name: 'user-stats-analysis',
          defaultJobOptions: {
            removeOnComplete: 10, // Keep last 10 completed jobs
            removeOnFail: 5, // Keep last 5 failed jobs
          },
        }),
      );

      // Add services and processors
      providers.push(QueueService);
      exports.push(BullModule, QueueService);
    } else {
      if (isLocalServer) {
        this.logger.log('⚠️ CloudQueueModule: BullMQ/Redis disabled (Local Server Mode)');
      } else {
        this.logger.warn('⚠️ CloudQueueModule: BullMQ/Redis disabled (no cloud connection)');
      }

      // Provide stub service for local mode or when no cloud connection
      providers.push({
        provide: QueueService,
        useValue: {
          // Stub implementation for local mode
          addUserStatsAnalysisJob: () => Promise.resolve({ id: 'stub-job' }),
          getJobCounts: () =>
            Promise.resolve({ waiting: 0, active: 0, completed: 0, failed: 0 }),
          cleanJobs: () => Promise.resolve(0),
        },
      });
      exports.push(QueueService);
    }

    return {
      module: CloudQueueModule,
      imports,
      providers,
      exports,
    };
  }

  private static async testRedisConnection(redisConfig: any) {
    if (!redisConfig || !Redis) {
      this.logger.log('Redis config is null or Redis not imported - skipping connection test');
      return;
    }

    const redis = new Redis(redisConfig);

    try {
      await redis.ping();
      this.logger.log('✅ Redis Connected Successfully');
      await redis.quit();
    } catch (error) {
      this.logger.error('❌ Redis Connection Failed - Full Error:', error);
    }
  }
}
