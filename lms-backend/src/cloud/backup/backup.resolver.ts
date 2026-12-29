import { Resolver, Mutation, Query, ObjectType, Field, Int } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/guards/roles.decorator';
import { CloudResolver } from '../../common/decorators/resolver-type.decorator';
import { NetworkAccess, NetworkMode } from '../../common/guards/network.guard';
import { CloudBackupService } from './backup.service';

@ObjectType()
export class BackupRunResultDto {
  @Field()
  success: boolean;

  @Field({ nullable: true })
  fileName?: string;

  @Field(() => [String])
  deletedOldBackups: string[];

  @Field()
  message: string;
}

@ObjectType()
export class BackupStatusDto {
  @Field()
  enabled: boolean;

  @Field()
  running: boolean;

  @Field()
  schedule: string;

  @Field(() => Int)
  keep: number;

  @Field(() => [String])
  backups: string[];
}

@Resolver()
@CloudResolver()
export class CloudBackupResolver {
  constructor(private readonly backupService: CloudBackupService) {}

  @Mutation(() => BackupRunResultDto, { name: 'triggerCloudBackup' })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('superadmin')
  async triggerCloudBackup(): Promise<BackupRunResultDto> {
    // Same switch as the daily backup, so a test machine with a copy of the
    // Drive login cannot upload into (and rotate) the real backup folder
    if (process.env.BACKUP_ENABLED !== 'true') {
      return {
        success: false,
        deletedOldBackups: [],
        message: 'Backups are turned off on this server (BACKUP_ENABLED is not true).',
      };
    }
    return this.backupService.createAndUploadBackup();
  }

  @Query(() => BackupStatusDto, { name: 'cloudBackupStatus' })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('superadmin')
  async cloudBackupStatus(): Promise<BackupStatusDto> {
    const enabled = process.env.BACKUP_ENABLED === 'true';
    return {
      enabled,
      running: await CloudBackupService.isRunning(),
      schedule: process.env.BACKUP_CRON || '0 2 * * *',
      keep: parseInt(process.env.BACKUP_RETENTION_DAYS || '7', 10),
      // Listed even when backups are off here, so a test machine can restore one
      backups: await this.backupService.listRemoteBackups(),
    };
  }

  @Query(() => [String], { name: 'listCloudBackups' })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('superadmin')
  async listCloudBackups(): Promise<string[]> {
    return this.backupService.listRemoteBackups();
  }
}
