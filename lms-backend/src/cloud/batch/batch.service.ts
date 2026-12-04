import {
  Injectable,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Batch } from '../../database/entities/cloud/batch.entity';
import { UserBatchEnrollment } from '../../database/entities/cloud/user-batch-enrollment.entity';
import { AuthenticatedUser } from '../../common/types';
import { BatchAdminDto, AcademicYearDto } from './dto/batch-admin.dto';

@Injectable()
export class BatchService {
  constructor(
    @InjectRepository(Batch, 'cloud')
    private readonly batchRepository: Repository<Batch>,
    @InjectRepository(UserBatchEnrollment, 'cloud')
    private readonly userBatchEnrollmentRepository: Repository<UserBatchEnrollment>,
  ) {}

  async findAll(user: AuthenticatedUser): Promise<Batch[]> {
    if (user.role === 'admin') {
      return this.batchRepository.find({ relations: ['school', 'users'] });
    }
    if (user.role === 'teacher') {
      return this.batchRepository.find({
        where: { school: { id: user.school_id } },
        relations: ['school', 'users'],
      });
    }
    throw new ForbiddenException('Access denied.');
  }

  async findById(
    id: string,
    user: AuthenticatedUser,
  ): Promise<Batch | undefined> {
    const batch = await this.batchRepository.findOne({
      where: { id },
      relations: ['school', 'users'],
    });
    if (!batch) {
      throw new NotFoundException('Batch not found.');
    }
    if (user.role === 'admin' || batch.school.id === user.school_id) {
      return batch;
    }
    throw new ForbiddenException('Access denied.');
  }

  async getAllBatches(): Promise<BatchAdminDto[]> {
    const batches = await this.batchRepository
      .createQueryBuilder('batch')
      .select(['batch.id', 'batch.name', 'batch.school_id'])
      .orderBy('batch.name', 'ASC')
      .getMany();

    return batches.map(batch => ({
      id: batch.id,
      name: batch.name,
      school_id: batch.school_id,
    }));
  }

  async getAllAcademicYears(batchIds?: string[]): Promise<AcademicYearDto[]> {
    let query = this.userBatchEnrollmentRepository
      .createQueryBuilder('enrollment')
      .leftJoin('enrollment.batch', 'batch')
      .select('enrollment.batch_id', 'batch_id')
      .addSelect('enrollment.academic_year', 'academic_year')
      .addSelect('batch.name', 'batch_name')
      .groupBy('enrollment.batch_id')
      .addGroupBy('enrollment.academic_year')
      .addGroupBy('batch.name');

    if (batchIds && batchIds.length > 0) {
      query = query.where('enrollment.batch_id IN (:...batchIds)', { batchIds });
    }

    const result = await query
      .orderBy('enrollment.batch_id', 'ASC')
      .addOrderBy('enrollment.academic_year', 'DESC')
      .getRawMany();

    return result.map(row => ({
      batch_id: row.batch_id,
      academic_year: row.academic_year,
      batch_name: row.batch_name,
    }));
  }
}
