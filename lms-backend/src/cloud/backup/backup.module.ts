import { Module, DynamicModule, Logger } from '@nestjs/common';
import { CloudBackupService } from './backup.service';
import { CloudBackupResolver } from './backup.resolver';
import { CloudBackupRestoreController } from './backup-restore.controller';

@Module({})
export class CloudBackupModule {
  private static readonly logger = new Logger(CloudBackupModule.name);

  static forRoot(hasCloudConnection: boolean = false): DynamicModule {
    if (!hasCloudConnection) {
      return { module: CloudBackupModule, providers: [], exports: [] };
    }

    this.logger.log('💾 CloudBackupModule enabled (rclone + 7-day rotation)');

    return {
      module: CloudBackupModule,
      providers: [CloudBackupService, CloudBackupResolver],
      controllers: [CloudBackupRestoreController],
      exports: [CloudBackupService],
    };
  }
}
