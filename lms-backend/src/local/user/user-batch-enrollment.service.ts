import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, EntityManager } from 'typeorm';
import { LocalUserBatchEnrollment } from '../../database/entities/local/user-batch-enrollment.entity';
import { User } from '../../database/entities/local/user.entity';
import { Batch } from '../../database/entities/local/batch.entity';
import { AuthenticatedUser } from '../../common/types';
import {
  CreateUserBatchEnrollmentInput,
  UpdateUserBatchEnrollmentInput,
  BatchEnrollmentFilterInput,
} from './dto/user-batch-enrollment.input';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class UserBatchEnrollmentService {
  constructor(
    @InjectRepository(LocalUserBatchEnrollment, 'local')
    private enrollmentRepository: Repository<LocalUserBatchEnrollment>,
    @InjectRepository(User, 'local')
    private userRepository: Repository<User>,
    @InjectRepository(Batch, 'local')
    private batchRepository: Repository<Batch>,
  ) {}

  /**
   * Create a new user batch enrollment
   */
  async createEnrollment(
    input: CreateUserBatchEnrollmentInput,
    authUser: AuthenticatedUser,
  ): Promise<LocalUserBatchEnrollment> {
    // Verify permissions
    if (!['admin', 'teacher'].includes(authUser.role)) {
      throw new BadRequestException(
        'Only admins and teachers can create enrollments',
      );
    }

    // Validate academic year format
    if (!/^\d{4}-\d{4}$/.test(input.academic_year)) {
      throw new BadRequestException(
        'Academic year must be in format YYYY-YYYY (e.g., 2024-2025)',
      );
    }

    // Get entities with error handling
    const user = await this.userRepository.findOne({
      where: { id: input.user_id },
      relations: ['school', 'role'],
    });

    if (!user) {
      throw new NotFoundException(`User not found: ${input.user_id}`);
    }

    const batch = await this.batchRepository.findOne({
      where: { id: input.batch_id },
      relations: ['school'],
    });

    if (!batch) {
      throw new NotFoundException(`Batch not found: ${input.batch_id}`);
    }

    // Verify same school between user and batch
    if (user.school?.id !== batch.school?.id) {
      throw new BadRequestException(
        'User and batch must belong to the same school',
      );
    }

    // Verify auth user has permission for this school
    if (authUser.role !== 'admin' && authUser.school_id !== user.school.id) {
      throw new BadRequestException(
        'You can only enroll students in your own school',
      );
    }

    // Verify user has proper role (students only)
    if (user.role?.name !== 'student') {
      throw new BadRequestException('Only students can be enrolled in batches');
    }

    // Check for existing active enrollment in same batch
    const existingEnrollment = await this.enrollmentRepository.findOne({
      where: {
        user: { id: input.user_id },
        batch: { id: input.batch_id },
        status: 'active',
      },
    });

    if (existingEnrollment) {
      throw new ConflictException(
        `User ${user.email} is already actively enrolled in batch ${batch.name}`,
      );
    }

    try {
      // Create enrollment
      const enrollment = this.enrollmentRepository.create({
        universal_id: uuidv4(),
        user,
        batch,
        school: user.school,
        academic_year: input.academic_year,
        enrolled_at: input.enrolled_at
          ? new Date(input.enrolled_at)
          : new Date(),
        status: input.status || 'active',
        sync_status: 'pending',
      });

      return await this.enrollmentRepository.save(enrollment);
    } catch (error) {
      throw new BadRequestException(
        `Failed to create enrollment for user ${user.email} in batch ${batch.name}: ${error.message}`,
      );
    }
  }

  /**
   * Create enrollment within an existing transaction
   */
  async createEnrollmentWithTransaction(
    input: CreateUserBatchEnrollmentInput,
    authUser: AuthenticatedUser,
    transactionManager: EntityManager,
  ): Promise<LocalUserBatchEnrollment> {
    // Verify permissions
    if (!['admin', 'teacher'].includes(authUser.role)) {
      throw new BadRequestException(
        'Only admins and teachers can create enrollments',
      );
    }

    // Validate academic year format
    if (!/^\d{4}-\d{4}$/.test(input.academic_year)) {
      throw new BadRequestException(
        'Academic year must be in format YYYY-YYYY (e.g., 2024-2025)',
      );
    }

    // Get entities using transaction manager
    const user = await transactionManager.findOne(User, {
      where: { id: input.user_id },
      relations: ['school', 'role'],
    });

    if (!user) {
      throw new NotFoundException(`User not found: ${input.user_id}`);
    }

    const batch = await transactionManager.findOne(Batch, {
      where: { id: input.batch_id },
      relations: ['school'],
    });

    if (!batch) {
      throw new NotFoundException(`Batch not found: ${input.batch_id}`);
    }

    // Verify same school between user and batch
    if (user.school?.id !== batch.school?.id) {
      throw new BadRequestException(
        'User and batch must belong to the same school',
      );
    }

    // Verify auth user has permission for this school
    if (authUser.role !== 'admin' && authUser.school_id !== user.school.id) {
      throw new BadRequestException(
        'You can only enroll students in your own school',
      );
    }

    // Verify user has proper role (students only)
    if (user.role?.name !== 'student') {
      throw new BadRequestException('Only students can be enrolled in batches');
    }

    // Check for existing active enrollment in same batch
    const existingEnrollment = await transactionManager.findOne(
      LocalUserBatchEnrollment,
      {
        where: {
          user: { id: input.user_id },
          batch: { id: input.batch_id },
          status: 'active',
        },
      },
    );

    if (existingEnrollment) {
      throw new ConflictException(
        `User ${user.email} is already actively enrolled in batch ${batch.name}`,
      );
    }

    try {
      // Create enrollment using transaction manager
      const enrollment = transactionManager.create(LocalUserBatchEnrollment, {
        universal_id: uuidv4(),
        user,
        batch,
        school: user.school,
        academic_year: input.academic_year,
        enrolled_at: input.enrolled_at
          ? new Date(input.enrolled_at)
          : new Date(),
        status: input.status || 'active',
        sync_status: 'pending',
      });

      return await transactionManager.save(
        LocalUserBatchEnrollment,
        enrollment,
      );
    } catch (error) {
      throw new BadRequestException(
        `Failed to create enrollment for user ${user.email} in batch ${batch.name}: ${error.message}`,
      );
    }
  }

  /**
   * Update an existing enrollment
   */
  async updateEnrollment(
    enrollmentId: string,
    input: UpdateUserBatchEnrollmentInput,
    authUser: AuthenticatedUser,
  ): Promise<LocalUserBatchEnrollment> {
    if (!['admin', 'teacher'].includes(authUser.role)) {
      throw new BadRequestException(
        'Only admins and teachers can update enrollments',
      );
    }

    const enrollment = await this.enrollmentRepository.findOne({
      where: { id: enrollmentId },
      relations: ['user', 'batch', 'school'],
    });

    if (!enrollment) {
      throw new NotFoundException(`Enrollment not found: ${enrollmentId}`);
    }

    // Update fields
    if (input.status !== undefined) {
      enrollment.status = input.status;

      // Set completed_at if status is completed
      if (input.status === 'completed' && !enrollment.completed_at) {
        enrollment.completed_at = new Date();
      }
    }

    if (input.completed_at !== undefined) {
      enrollment.completed_at = input.completed_at
        ? new Date(input.completed_at)
        : null;
    }

    enrollment.sync_status = 'pending';

    return this.enrollmentRepository.save(enrollment);
  }

  /**
   * Get enrollments with filters
   */
  async getEnrollments(
    filter: BatchEnrollmentFilterInput,
    authUser: AuthenticatedUser,
  ): Promise<LocalUserBatchEnrollment[]> {
    const query = this.enrollmentRepository
      .createQueryBuilder('enrollment')
      .leftJoinAndSelect('enrollment.user', 'user')
      .leftJoinAndSelect('enrollment.batch', 'batch')
      .leftJoinAndSelect('enrollment.school', 'school')
      .leftJoinAndSelect('user.role', 'role');

    // School filtering based on user role
    if (authUser.role !== 'admin') {
      query.andWhere('school.id = :schoolId', {
        schoolId: authUser.school_id,
      });
    }

    // Apply filters
    if (filter.batch_id) {
      query.andWhere('batch.id = :batchId', { batchId: filter.batch_id });
    }

    if (filter.user_id) {
      query.andWhere('user.id = :userId', { userId: filter.user_id });
    }

    if (filter.academic_year) {
      query.andWhere('enrollment.academic_year = :academicYear', {
        academicYear: filter.academic_year,
      });
    }

    if (filter.status) {
      query.andWhere('enrollment.status = :status', { status: filter.status });
    }

    return query.orderBy('enrollment.enrolled_at', 'DESC').getMany();
  }

  /**
   * Get active students in a batch (convenience method)
   * @param batchId - The batch ID
   * @param academicYear - Optional academic year filter
   */
  async getActiveStudentsInBatch(
    batchId: string,
    academicYear?: string,
  ): Promise<User[]> {
    const whereCondition: any = {
      batch: { id: batchId },
      status: 'active',
    };

    if (academicYear) {
      whereCondition.academic_year = academicYear;
    }

    const enrollments = await this.enrollmentRepository.find({
      where: whereCondition,
      relations: ['user', 'user.role'],
    });

    return enrollments.map((enrollment) => enrollment.user);
  }

  /**
   * Get user's enrollment history
   */
  async getUserEnrollmentHistory(
    userId: string,
  ): Promise<LocalUserBatchEnrollment[]> {
    return this.enrollmentRepository.find({
      where: { user: { id: userId } },
      relations: ['batch', 'school'],
      order: { enrolled_at: 'DESC' },
    });
  }

  /**
   * Transfer student to different batch
   */
  async transferStudent(
    userId: string,
    fromBatchId: string,
    toBatchId: string,
    academicYear: string,
    authUser?: AuthenticatedUser,
  ): Promise<{
    oldEnrollment: LocalUserBatchEnrollment;
    newEnrollment: LocalUserBatchEnrollment;
  }> {
    // End current enrollment
    const currentEnrollment = await this.enrollmentRepository.findOne({
      where: {
        user: { id: userId },
        batch: { id: fromBatchId },
        status: 'active',
      },
      relations: ['user', 'batch', 'school'],
    });

    if (!currentEnrollment) {
      throw new NotFoundException('Active enrollment not found for transfer');
    }

    currentEnrollment.status = 'transferred';
    currentEnrollment.completed_at = new Date();
    currentEnrollment.sync_status = 'pending';

    const oldEnrollment =
      await this.enrollmentRepository.save(currentEnrollment);

    // Create new enrollment
    const newEnrollment = await this.createEnrollment(
      {
        user_id: userId,
        batch_id: toBatchId,
        academic_year: academicYear,
        status: 'active',
      },
      authUser,
    );

    return { oldEnrollment, newEnrollment };
  }

  /**
   * Delete an enrollment (soft delete)
   */
  async deleteEnrollment(
    enrollmentId: string,
    authUser: AuthenticatedUser,
  ): Promise<boolean> {
    if (authUser.role !== 'admin') {
      throw new BadRequestException('Only admins can delete enrollments');
    }

    const result = await this.enrollmentRepository.softDelete(enrollmentId);
    return result.affected > 0;
  }

  /**
   * Get user's current active enrollment
   */
  async getCurrentActiveEnrollment(
    userId: string,
  ): Promise<LocalUserBatchEnrollment | null> {
    return this.enrollmentRepository.findOne({
      where: {
        user: { id: userId },
        status: 'active',
      },
      relations: ['batch', 'school'],
    });
  }
}
