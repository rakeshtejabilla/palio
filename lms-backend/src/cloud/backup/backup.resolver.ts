import { Resolver, Mutation, Query, ObjectType, Field } from '@nestjs/graphql';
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

@Resolver()
@CloudResolver()
export class CloudBackupResolver {
  constructor(private readonly backupService: CloudBackupService) {}

  @Mutation(() => BackupRunResultDto, { name: 'triggerCloudBackup' })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('superadmin')
  async triggerCloudBackup(): Promise<BackupRunResultDto> {
    return this.backupService.createAndUploadBackup();
  }

  @Query(() => [String], { name: 'listCloudBackups' })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('superadmin')
  async listCloudBackups(): Promise<string[]> {
    return this.backupService.listRemoteBackups();
  }
}
