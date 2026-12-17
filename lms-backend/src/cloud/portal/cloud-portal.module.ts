import { Module, DynamicModule, Logger } from '@nestjs/common';
import { getDataSourceToken } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { CloudPortalService } from './cloud-portal.service';
import { CloudPortalResolver } from './cloud-portal.resolver';
import { CloudAnalysisService } from './cloud-analysis.service';
import { CloudSchoolAdminService } from './cloud-school-admin.service';
import { CloudSchoolAdminResolver } from './cloud-school-admin.resolver';
import { CloudFilesController } from './cloud-files.controller';
import { SyncRequestService } from './sync-request.service';
import { SyncRequestResolver } from './sync-request.resolver';
import { AuthModule } from '../auth/auth.module';
import { LLMModule } from '../llm/llm.module';
import { CloudSyncModule } from '../sync/cloud-sync.module';
import { SchoolModule } from '../school/school.module';
import { CloudDeepTopic } from '../../database/entities/cloud/deep-topic.entity';
import { UserController } from '../../local/user/user.controller';
import { BatchService } from '../../local/batch/batch.service';
import { FileUploadService } from '../../local/fileUpload/file-upload.service';

@Module({})
export class CloudPortalModule {
  private static readonly logger = new Logger(CloudPortalModule.name);

  static forRoot(enablePortal: boolean = false): DynamicModule {
    if (!enablePortal) {
      return { module: CloudPortalModule, providers: [], exports: [] };
    }

    this.logger.log(
      '🏫 CloudPortalModule enabled (Multi-tenant Cloud mode for students/teachers/admins)',
    );

    return {
      module: CloudPortalModule,
      imports: [
        AuthModule.forRoot(true),
        LLMModule.forRoot(true),
        SchoolModule.forRoot(true),
        CloudSyncModule.forRoot(true),
      ],
      // UserController reads the students CSV
      controllers: [CloudFilesController, UserController],
      providers: [
        CloudPortalService,
        CloudPortalResolver,
        SyncRequestService,
        SyncRequestResolver,
        CloudAnalysisService,
        CloudSchoolAdminService,
        CloudSchoolAdminResolver,
        {
          // The only BatchService method UserController uses
          provide: BatchService,
          inject: [CloudSchoolAdminService],
          useFactory: (admin: CloudSchoolAdminService) => ({
            findById: admin.getBatch.bind(admin),
          }),
        },
        {
          // Same file handling as local, with the cloud's deep topics
          provide: FileUploadService,
          inject: [getDataSourceToken('cloud')],
          useFactory: (cloud: DataSource) =>
            new FileUploadService(cloud.getRepository(CloudDeepTopic) as any),
        },
      ],
      exports: [CloudPortalService],
    };
  }
}
