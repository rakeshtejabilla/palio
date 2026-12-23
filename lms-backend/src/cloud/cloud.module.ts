import { Module, DynamicModule } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { NetworkGuard } from '../common/guards/network.guard';
import { AuthModule } from './auth/auth.module';
import { UserModule } from './user/user.module';
import { SchoolModule } from './school/school.module';
import { CommonModule } from '../common/common.module';
import { BatchModule } from './batch/batch.module';
import { CloudQueueModule } from './queue/cloud-queue.module';
import { LLMModule } from './llm/llm.module';
import { StudentsModule } from './students/students.module';
import { AnalyticsModule } from './analytics/analytics.module';
import { CurriculumModule } from './curriculum/curriculum.module';
import { CloudSyncModule } from './sync/cloud-sync.module';
import { CloudBackupModule } from './backup/backup.module';
import { CloudPortalModule } from './portal/cloud-portal.module';
import { BulkLogModule } from './bulk-log/bulk-log.module';

@Module({})
export class CloudModule {
  static forRoot(hasCloudConnection: boolean = false): DynamicModule {
    const imports = [
      CommonModule,
      AuthModule.forRoot(hasCloudConnection),
      UserModule.forRoot(hasCloudConnection),
      SchoolModule.forRoot(hasCloudConnection),
      BatchModule.forRoot(hasCloudConnection),
      StudentsModule.forRoot(hasCloudConnection),
      CloudQueueModule.forRoot(hasCloudConnection),
      LLMModule.forRoot(hasCloudConnection),
      AnalyticsModule.forRoot(hasCloudConnection),
      CurriculumModule.forRoot(hasCloudConnection),
      CloudSyncModule.forRoot(hasCloudConnection),
      CloudBackupModule.forRoot(hasCloudConnection),
      BulkLogModule.forRoot(hasCloudConnection),
      CloudPortalModule.forRoot(
        hasCloudConnection && process.env.IS_LOCAL_SERVER !== 'true',
      ),
    ];

    return {
      module: CloudModule,
      imports,
      providers: [
        {
          provide: APP_GUARD,
          useClass: NetworkGuard,
        },
      ],
    };
  }
}
