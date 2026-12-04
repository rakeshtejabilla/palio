import { Module, DynamicModule, Logger } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CloudSyncService } from './cloud-sync.service';
import { CloudSyncResolver } from './cloud-sync.resolver';
import { LLMModule } from '../llm/llm.module';

// Cloud entities needed by the sync service
import { School as CloudSchool } from '../../database/entities/cloud/school.entity';
import { User as CloudUser } from '../../database/entities/cloud/user.entity';
import { Role as CloudRole } from '../../database/entities/cloud/role.entity';
import { Batch as CloudBatch } from '../../database/entities/cloud/batch.entity';
import { UserBatchEnrollment as CloudUserBatchEnrollment } from '../../database/entities/cloud/user-batch-enrollment.entity';
import { UserClassEnrollment as CloudUserClassEnrollment } from '../../database/entities/cloud/user-class-enrollment.entity';
import { UserQuestionStats as CloudUserQuestionStats } from '../../database/entities/cloud/user-question-stats.entity';
import { UserDeepTopicSummary as CloudUserDeepTopicSummary } from '../../database/entities/cloud/user-deep-topic-summary.entity';
import { CloudSubject } from '../../database/entities/cloud/subject.entity';
import { CloudClass } from '../../database/entities/cloud/class.entity';
import { CloudSchoolSubjectAllocation } from '../../database/entities/cloud/school-subject-allocation.entity';
import { CloudSchoolClassAllocation } from '../../database/entities/cloud/school-class-allocation.entity';

@Module({})
export class CloudSyncModule {
  private static readonly logger = new Logger(CloudSyncModule.name);

  static forRoot(hasCloudConnection: boolean = false): DynamicModule {
    if (!hasCloudConnection) {
      this.logger.warn('⚠️ CloudSyncModule disabled (no cloud connection)');
      return { module: CloudSyncModule, imports: [], providers: [], exports: [] };
    }

    this.logger.log('🔁 CloudSyncModule: Sync API endpoints enabled');

    return {
      module: CloudSyncModule,
      imports: [
        LLMModule.forRoot(hasCloudConnection),
        TypeOrmModule.forFeature(
          [
            CloudSchool,
            CloudUser,
            CloudRole,
            CloudBatch,
            CloudUserBatchEnrollment,
            CloudUserClassEnrollment,
            CloudUserQuestionStats,
            CloudUserDeepTopicSummary,
            CloudSubject,
            CloudClass,
            CloudSchoolSubjectAllocation,
            CloudSchoolClassAllocation,
          ],
          'cloud',
        ),
      ],
      providers: [CloudSyncService, CloudSyncResolver],
      exports: [CloudSyncService],
    };
  }
}
