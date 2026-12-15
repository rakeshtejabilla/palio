import { Module } from '@nestjs/common';
import { getDataSourceToken, TypeOrmModule } from '@nestjs/typeorm';
import { SyncService } from './sync.service';
import { CloudRequestPoller } from './cloud-request-poller.service';
import { SyncResolver } from './sync.resolver';
import { SyncJob } from '../../database/entities/local/sync-job.entity';
import { SyncMetadata } from '../../database/entities/local/sync-metadata.entity';
import { User as LocalUser } from '../../database/entities/local/user.entity';
import { School as LocalSchool } from '../../database/entities/local/school.entity';
import { CommonModule } from '../../common/common.module';

@Module({
  imports: [
    TypeOrmModule.forFeature(
      [SyncJob, SyncMetadata, LocalUser, LocalSchool],
      'local',
    ),
    CommonModule, // Import CommonModule to access ConnectionService
  ],
  providers: [
    {
      provide: 'LOCAL_DATA_SOURCE',
      useFactory: (dataSource) => dataSource,
      inject: [getDataSourceToken('local')],
    },
    // Don't provide CLOUD_DATA_SOURCE here - SyncService will get it from ConnectionService when needed
    SyncService,
    SyncResolver,
    CloudRequestPoller,
  ],
  exports: [SyncService, CloudRequestPoller],
})
export class SyncModule {}
