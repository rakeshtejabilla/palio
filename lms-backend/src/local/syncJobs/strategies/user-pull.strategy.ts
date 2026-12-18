import { Logger } from '@nestjs/common';
import { Like } from 'typeorm';
import { PulledRecord } from '../../../common/services/cloud-api.service';
import { BaseSyncStrategy, PullResult, PushResult } from './base-sync-strategy';
import { User as LocalUser } from '../../../database/entities/local/user.entity';
import { School as LocalSchool } from '../../../database/entities/local/school.entity';
import { Role as LocalRole } from '../../../database/entities/local/role.entity';

export class UserPullStrategy extends BaseSyncStrategy {
  private readonly logger = new Logger(UserPullStrategy.name);

  getEntityName(): string {
    return 'USERS';
  }

  async pushToCloud(): Promise<PushResult> {
    throw new Error('Push operation not supported in UserPullStrategy');
  }

  async pullFromCloud(): Promise<PullResult> {
    const result: PullResult = {
      totalRecords: 0,
      processedRecords: 0,
      failedRecords: 0,
      errors: [],
    };

    try {
      this.logger.log(
        `Starting user pull (via API) from cloud to local for school: ${this.context.schoolId}`,
      );

      const localUserRepo =
        this.context.localDataSource.getRepository(LocalUser);
      const localSchoolRepo =
        this.context.localDataSource.getRepository(LocalSchool);
      const localRoleRepo =
        this.context.localDataSource.getRepository(LocalRole);

      const localUserCount = await localUserRepo.count({
        where: { school: { id: this.context.schoolId } },
      });

      const apiRes = await this.context.cloudApiService.pullUsers(
        localUserCount > 0,
        this.context.syncMetadata?.last_cloud_pull_at,
      );

      const cloudUsers = apiRes.users ?? [];
      result.totalRecords = cloudUsers.length;

      this.logger.log(
        `Found ${cloudUsers.length} users to sync for this school`,
      );

      if (cloudUsers.length === 0) {
        this.logger.log('No users to sync. Skipping.');
        await this.updateSyncMetadata();
        return result;
      }

      const stored: PulledRecord[] = [];
      let offset = 0;
      const batchSize = this.context.batchSize;

      while (offset < cloudUsers.length) {
        const batchUsers = cloudUsers.slice(offset, offset + batchSize);
        for (const cloudUser of batchUsers) {
          try {
            if (!cloudUser.school_id) {
              result.failedRecords++;
              result.errors.push(
                `User ${cloudUser.email} has no school assigned in cloud DB`,
              );
              continue;
            }

            const relations = ['school', 'role'];
            let existingUser = await localUserRepo.findOne({
              where: { universal_id: cloudUser.universal_id },
              relations,
            });
            const loginIdOwner = cloudUser.login_id
              ? await localUserRepo.findOne({
                  where: { login_id: cloudUser.login_id },
                  relations,
                })
              : null;

            const localSchool = await localSchoolRepo.findOne({
              where: { id: cloudUser.school_id },
            });

            if (!localSchool) {
              result.failedRecords++;
              result.errors.push(
                `User ${cloudUser.email}: School ${cloudUser.school_id} not found locally. Run school sync first.`,
              );
              continue;
            }

            if (
              loginIdOwner &&
              loginIdOwner.universal_id !== cloudUser.universal_id
            ) {
              if (
                !existingUser &&
                loginIdOwner.email?.toLowerCase() ===
                  cloudUser.email?.toLowerCase()
              ) {
                existingUser = loginIdOwner; // same person
              } else {
                // Two people got the same login ID, one here and one on the
                // cloud. The cloud never accepted the one here, so that one
                // gets the next free ID.
                const newId = await this.nextFreeLoginId(
                  cloudUser.login_id,
                  cloudUsers.map((u) => u.login_id),
                );
                await localUserRepo.update(
                  { id: loginIdOwner.id },
                  {
                    login_id: newId,
                    sync_status: 'pending',
                    updated_at: new Date(),
                  },
                );
                (result.notices ??= []).push(
                  `Login ID changed: ${loginIdOwner.first_name} ${loginIdOwner.last_name} must now use ${newId}, because ${cloudUser.login_id} was given to ${cloudUser.first_name} ${cloudUser.last_name} on the cloud`,
                );
              }
            }

            if (existingUser) {
              if (
                new Date(cloudUser.updated_at) >
                  new Date(existingUser.updated_at) ||
                !existingUser.school ||
                existingUser.school.id !== cloudUser.school_id
              ) {
                await localUserRepo.update(
                  { id: existingUser.id },
                  {
                    email: cloudUser.email,
                    login_id: cloudUser.login_id ?? existingUser.login_id,
                    first_name: cloudUser.first_name,
                    last_name: cloudUser.last_name,
                    phone_number: cloudUser.phone_number,
                    password: cloudUser.password,
                    is_active: cloudUser.is_active,
                    is_verified: cloudUser.is_verified,
                    school: localSchool,
                    sync_status: 'synced',
                    updated_at: cloudUser.updated_at
                      ? new Date(cloudUser.updated_at)
                      : new Date(),
                  },
                );
              } else {
                await localUserRepo.update(
                  { id: existingUser.id },
                  { sync_status: 'synced' },
                );
              }
            } else {
              const localUser = localUserRepo.create({
                universal_id: cloudUser.universal_id,
                login_id: cloudUser.login_id,
                email: cloudUser.email,
                first_name: cloudUser.first_name,
                last_name: cloudUser.last_name,
                phone_number: cloudUser.phone_number,
                password: cloudUser.password,
                is_active: cloudUser.is_active,
                is_verified: cloudUser.is_verified,
                sync_status: 'synced',
                created_at: cloudUser.created_at
                  ? new Date(cloudUser.created_at)
                  : new Date(),
                updated_at: cloudUser.updated_at
                  ? new Date(cloudUser.updated_at)
                  : new Date(),
              });

              localUser.school = localSchool;

              if (cloudUser.role_name) {
                const localRole = await localRoleRepo.findOne({
                  where: { name: cloudUser.role_name },
                });
                if (localRole) {
                  localUser.role = localRole;
                } else {
                  this.logger.warn(
                    `Role ${cloudUser.role_name} not found in local DB for user ${cloudUser.universal_id}`,
                  );
                }
              }

              await localUserRepo.save(localUser);
            }

            result.processedRecords++;
            stored.push({
              id: cloudUser.universal_id,
              updated_at: cloudUser.updated_at,
            });
          } catch (error) {
            result.failedRecords++;
            const errorMsg = `Failed to sync user ${cloudUser.universal_id}: ${error.message}`;
            this.logger.error(errorMsg);
            result.errors.push(errorMsg);
          }
        }

        offset += batchSize;
        await this.updateJobProgress(
          result.processedRecords,
          cloudUsers.length,
        );
      }

      await this.acknowledgePull('USERS', stored);
      await this.updateSyncMetadata();

      this.logger.log(
        `User pull completed: ${result.processedRecords} processed, ${result.failedRecords} failed`,
      );
    } catch (error) {
      this.logger.error(`User pull failed: ${error.message}`, error.stack);
      result.errors.push(error.message);
      throw error;
    }

    return result;
  }

  /** Next number after every ID used here or coming from the cloud */
  private async nextFreeLoginId(
    takenId: string,
    cloudIds: string[],
  ): Promise<string> {
    const prefix = takenId.replace(/\d+$/, '');
    const local = await this.context.localDataSource
      .getRepository(LocalUser)
      .find({
        select: ['id', 'login_id'],
        where: { login_id: Like(`${prefix}%`) },
        withDeleted: true,
      });
    const numbers = [...local.map((u) => u.login_id), ...cloudIds]
      .filter((id) => id?.startsWith(prefix))
      .map((id) => Number(id!.slice(prefix.length)))
      .filter(Number.isInteger);
    return `${prefix}${String(Math.max(...numbers) + 1).padStart(4, '0')}`;
  }
}
