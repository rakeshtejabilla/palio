import { Logger } from '@nestjs/common';
import { BaseSyncStrategy, PullResult, PushResult } from './base-sync-strategy';
import { School as LocalSchool } from '../../../database/entities/local/school.entity';

export class SchoolPullStrategy extends BaseSyncStrategy {
  private readonly logger = new Logger(SchoolPullStrategy.name);

  getEntityName(): string {
    return 'SCHOOLS';
  }

  async pushToCloud(): Promise<PushResult> {
    throw new Error('Push operation not supported in SchoolPullStrategy');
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
        `Starting school pull (via API) from cloud to local for school: ${this.context.schoolId}`,
      );

      const localSchoolRepo =
        this.context.localDataSource.getRepository(LocalSchool);

      const existingInLocal = await localSchoolRepo.findOne({
        where: { id: this.context.schoolId },
      });

      const lastPullAt = existingInLocal
        ? this.context.syncMetadata?.last_cloud_pull_at
        : undefined;

      const apiRes = await this.context.cloudApiService.pullSchool(lastPullAt);
      if (!apiRes.found || !apiRes.school) {
        this.logger.log('No school changes to pull from cloud.');
        await this.updateSyncMetadata();
        return result;
      }

      const cloudSchool = apiRes.school;
      result.totalRecords = 1;

      const existingSchoolCount = await localSchoolRepo.count();
      if (existingSchoolCount > 0) {
        const existingSchools = await localSchoolRepo.find();
        const hasDifferentSchool = existingSchools.some(
          (s) => s.id !== cloudSchool.id,
        );
        if (hasDifferentSchool) {
          const existingIds = existingSchools.map((s) => s.id).join(', ');
          const errorMsg = `Cannot sync school ${cloudSchool.id}. Local database already contains different school(s): ${existingIds}. Only one school is allowed per local database.`;
          this.logger.error(errorMsg);
          result.errors.push(errorMsg);
          result.failedRecords = 1;
          return result;
        }
      }

      const existingSchool = await localSchoolRepo.findOne({
        where: { id: cloudSchool.id },
      });

      if (existingSchool) {
        await localSchoolRepo.update(
          { id: cloudSchool.id },
          {
            name: cloudSchool.name,
            school_code: (cloudSchool as any).school_code,
            sync_status: 'synced',
            updated_at: cloudSchool.updated_at
              ? new Date(cloudSchool.updated_at)
              : new Date(),
          },
        );
        this.logger.debug(
          `Updated school: ${cloudSchool.id} - ${cloudSchool.name}`,
        );
      } else {
        const localSchool = localSchoolRepo.create({
          id: cloudSchool.id,
          name: cloudSchool.name,
          school_code: (cloudSchool as any).school_code,
          sync_status: 'synced',
          created_at: cloudSchool.created_at
            ? new Date(cloudSchool.created_at)
            : new Date(),
          updated_at: cloudSchool.updated_at
            ? new Date(cloudSchool.updated_at)
            : new Date(),
        });
        await localSchoolRepo.save(localSchool);
        this.logger.debug(
          `Inserted school: ${cloudSchool.id} - ${cloudSchool.name}`,
        );
      }

      result.processedRecords = 1;
      await this.updateJobProgress(1, 1);
      await this.updateSyncMetadata();

      this.logger.log(
        `School pull completed: ${result.processedRecords} processed, ${result.failedRecords} failed`,
      );
    } catch (error) {
      this.logger.error(`School pull failed: ${error.message}`, error.stack);
      result.errors.push(error.message);
    }

    return result;
  }
}
