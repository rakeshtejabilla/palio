import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { School } from '../../database/entities/cloud/school.entity';
import { CreateSchoolInput } from './dto/create-school.input';

@Injectable()
export class SchoolService {
  constructor(
    @InjectRepository(School, 'cloud') // ⚠️ connection name
    private readonly repo: Repository<School>,
  ) {}

  async findAll(): Promise<School[]> {
    return this.repo.find();
  }

  async createSchool(input: CreateSchoolInput): Promise<School> {
    const school = this.repo.create(input);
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
