import { Logger } from '@nestjs/common';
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

            const existingUser = await localUserRepo.findOne({
              where: [
                { universal_id: cloudUser.universal_id },
                ...(cloudUser.login_id
                  ? [{ login_id: cloudUser.login_id }]
                  : []),
              ],
              relations: ['school', 'role'],
            });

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
}
