import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Repository } from 'typeorm';
import { School } from '../../database/entities/cloud/school.entity';
import { CreateSchoolInput } from './dto/create-school.input';
import { forget } from '../cache/cloud-cache';
import { generateUniqueSchoolCode } from '../../common/utils/login-id.util';

@Injectable()
export class SchoolService implements OnModuleInit {
  private readonly logger = new Logger(SchoolService.name);

  constructor(
    @InjectRepository(School, 'cloud') // ⚠️ connection name
    private readonly repo: Repository<School>,
  ) {}

  async onModuleInit() {
    await this.backfillSchoolCodes();
  }

  async backfillSchoolCodes(): Promise<void> {
    try {
      const allSchools = await this.repo.find({ order: { created_at: 'ASC' } });
      const existingCodes = allSchools
        .map((s) => s.school_code)
        .filter(Boolean) as string[];

      for (const school of allSchools) {
        if (!school.school_code) {
          const code = generateUniqueSchoolCode(school.name, existingCodes);
          existingCodes.push(code);
          await this.repo.update({ id: school.id }, { school_code: code });
          this.logger.log(
            `Backfilled school_code=${code} for school "${school.name}"`,
          );
        }
      }
    } catch (err) {
      this.logger.warn(`Could not backfill school_codes: ${err.message}`);
    }
  }

  async findAll(): Promise<School[]> {
    return this.repo.find();
  }

  async createSchool(input: CreateSchoolInput): Promise<School> {
    const existing = await this.repo.find({ select: ['school_code'] });
    const existingCodes = existing
      .map((s) => s.school_code)
      .filter(Boolean) as string[];
    const schoolCode = generateUniqueSchoolCode(input.name, existingCodes);

    const school = this.repo.create({
      ...input,
      school_code: schoolCode,
    });
    return this.repo.save(school);
  }

  async updateSchool(id: string, name: string): Promise<School> {
    const school = await this.repo.findOneBy({ id });
    if (!school) {
      throw new Error(`School with id ${id} not found`);
    }
    school.name = name;
    school.updated_at = new Date();
    return this.repo.save(school);
  }

  async setSchoolCloudOnly(id: string, cloudOnly: boolean): Promise<School> {
    const school = await this.repo.findOneBy({ id });
    if (!school) {
      throw new Error(`School with id ${id} not found`);
    }
    school.cloud_only = cloudOnly;
    this.logger.log(
      `School "${school.name}" is now ${cloudOnly ? 'cloud only' : 'local + cloud'}`,
    );
    const saved = await this.repo.save(school);
    // Answers on the cloud are allowed or refused by this: apply it at once
    await forget(`school:cloud-only:${id}`);
    return saved;
  }

  /** Record counts, to compare with the local server before switching */
  async getRecordCounts(id: string) {
    const [row] = await this.repo.query(
      `SELECT
         (SELECT COUNT(*) FROM users u JOIN roles r ON r.id = u.role_id
           WHERE u.school_id = $1 AND u.deleted_at IS NULL AND r.name = 'student')::int AS students,
         (SELECT COUNT(*) FROM users u JOIN roles r ON r.id = u.role_id
           WHERE u.school_id = $1 AND u.deleted_at IS NULL AND r.name = 'teacher')::int AS teachers,
         (SELECT COUNT(*) FROM batches WHERE school_id = $1 AND deleted_at IS NULL)::int AS batches,
         (SELECT COUNT(*) FROM user_question_stats
           WHERE school_id = $1 AND deleted_at IS NULL)::int AS answers`,
      [id],
    );
    return row;
  }

  async deleteSchool(id: string): Promise<boolean> {
    const school = await this.repo.findOneBy({ id });
    if (!school) {
      throw new Error(`School with id ${id} not found`);
    }

    // Clean up dependent records gracefully to avoid foreign key violations
    await this.repo
      .query(`UPDATE users SET school_id = NULL WHERE school_id = $1`, [id])
      .catch(() => null);
    await this.repo
      .query(`DELETE FROM school_subject_allocations WHERE school_id = $1`, [id])
      .catch(() => null);
    await this.repo
      .query(`DELETE FROM school_class_allocations WHERE school_id = $1`, [id])
      .catch(() => null);
    await this.repo
      .query(`DELETE FROM user_batch_enrollment WHERE school_id = $1`, [id])
      .catch(() => null);
    await this.repo
      .query(`DELETE FROM user_class_enrollment WHERE school_id = $1`, [id])
      .catch(() => null);
    await this.repo
      .query(`DELETE FROM user_question_stats WHERE school_id = $1`, [id])
      .catch(() => null);
    await this.repo
      .query(`DELETE FROM user_deep_topic_summary WHERE school_id = $1`, [id])
      .catch(() => null);
    await this.repo
      .query(`DELETE FROM llm_analysis_jobs WHERE school_id = $1`, [id])
      .catch(() => null);
    await this.repo
      .query(`DELETE FROM batches WHERE school_id = $1`, [id])
      .catch(() => null);

    const result = await this.repo.delete({ id });
    return (result.affected ?? 0) > 0;
  }
}
