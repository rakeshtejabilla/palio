import { Logger } from '@nestjs/common';
import { BaseSyncStrategy, PushResult, PullResult, sentVersion } from './base-sync-strategy';
import { User as LocalUser } from '../../../database/entities/local/user.entity';

export class UserPushStrategy extends BaseSyncStrategy {
  private readonly logger = new Logger(UserPushStrategy.name);

  getEntityName(): string {
    return 'USERS';
  }

  async pullFromCloud(): Promise<PullResult> {
    throw new Error('Pull operation not supported in UserPushStrategy');
  }

  async pushToCloud(): Promise<PushResult> {
    const result: PushResult = {
      totalRecords: 0,
      processedRecords: 0,
      failedRecords: 0,
      errors: [],
    };

    try {
      this.logger.log(
        `Starting user push (via API) from local to cloud for school: ${this.context.schoolId}`,
      );

      const localUserRepo =
        this.context.localDataSource.getRepository(LocalUser);

      const queryBuilder = localUserRepo
        .createQueryBuilder('user')
        .leftJoinAndSelect('user.school', 'school')
        .leftJoinAndSelect('user.role', 'role')
        .where('user.deleted_at IS NULL')
        .andWhere('user.school_id = :schoolId', {
          schoolId: this.context.schoolId,
        });

      if (this.context.syncMetadata?.last_local_push_at) {
        queryBuilder.andWhere(
          '(user.sync_status = :pendingStatus OR (user.updated_at > :lastSync AND user.sync_status != :syncedStatus))',
          {
            pendingStatus: 'pending',
            syncedStatus: 'synced',
            lastSync: this.context.syncMetadata.last_local_push_at,
          },
        );
      } else {
        queryBuilder.andWhere('user.sync_status != :syncedStatus', {
          syncedStatus: 'synced',
        });
      }

      const localUsers = await queryBuilder.getMany();
      result.totalRecords = localUsers.length;

      this.logger.log(`Found ${localUsers.length} users to push to cloud`);

      if (localUsers.length === 0) {
        this.logger.log('No users to push. Skipping.');
        await this.updatePushSyncMetadata();
        return result;
      }

      let offset = 0;
      const batchSize = this.context.batchSize;

      while (offset < localUsers.length) {
        const batchUsers = localUsers.slice(offset, offset + batchSize);
        const payload = batchUsers.map((u) => ({
          universal_id: u.universal_id,
          login_id: u.login_id,
          email: u.email,
          first_name: u.first_name,
          last_name: u.last_name,
          phone_number: u.phone_number,
          password: u.password,
          is_active: u.is_active,
          is_verified: u.is_verified,
          role_name: u.role?.name,
          school_id: this.context.schoolId,
          updated_at: u.updated_at,
          created_at: u.created_at,
        }));

        const apiRes = await this.context.cloudApiService.pushUsers(payload);
        result.processedRecords += apiRes.processedCount;
        result.failedRecords += apiRes.failedCount;
        if (apiRes.errors?.length) {
          result.errors.push(...apiRes.errors);
        }

        const failedIds = new Set(
          (apiRes.errors ?? [])
            .map((e) => e.match(/^user ([^\s:]+)/)?.[1])
            .filter(Boolean),
        );

        for (const u of batchUsers) {
          if (!failedIds.has(u.universal_id)) {
            await localUserRepo.update(sentVersion(u.id, u.updated_at), {
              sync_status: 'synced',
              updated_at: () => 'updated_at',
            });
          }
        }

        offset += batchSize;
        await this.updatePushJobProgress(
          result.processedRecords,
          localUsers.length,
        );
        this.logger.log(
          `Progress: ${result.processedRecords}/${localUsers.length} users`,
        );
      }

      await this.updatePushSyncMetadata();

      this.logger.log(
        `User push completed: ${result.processedRecords} processed, ${result.failedRecords} failed`,
      );
    } catch (error) {
      this.logger.error(`User push failed: ${error.message}`, error.stack);
      result.errors.push(error.message);
      throw error;
    }

    return result;
  }
}
