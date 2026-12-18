import {
  Injectable,
  BadRequestException,
  ForbiddenException,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, IsNull, Not, Repository } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import { deletedBatchName } from '../../common/utils/deleted-batch.util';
import { Batch } from '../../database/entities/local/batch.entity';
import { School } from '../../database/entities/local/school.entity';
import { LocalUserClassEnrollment } from '../../database/entities/local/user-class-enrollment.entity';
import { LocalUserBatchEnrollment } from '../../database/entities/local/user-batch-enrollment.entity';
import { AuthenticatedUser } from '../../common/types';
import { UserBatchEnrollmentService } from '../user/user-batch-enrollment.service';
import { LocalAcademicYearDto } from './types/academic-year.dto';
import { Class } from '../../database/entities/local/class.entity';
import { User } from '../../database/entities/local/user.entity';
import {
  BATCH_CONTENT_SQL,
  checkPromoteInput,
  noClassMessage,
  pathKey,
  pickSelected,
  PromoteBatchInput,
  PromoteBatchResult,
  PromoteContentPath,
} from './types/promote-batch.type';

@Injectable()
export class BatchService {
  constructor(
    @InjectRepository(Batch, 'local')
    private readonly batchRepository: Repository<Batch>,
    @InjectRepository(School, 'local')
    private readonly schoolRepository: Repository<School>,
    @InjectRepository(LocalUserClassEnrollment, 'local')
    private readonly userClassEnrollmentRepository: Repository<LocalUserClassEnrollment>,
    @InjectRepository(LocalUserBatchEnrollment, 'local')
    private readonly userBatchEnrollmentRepository: Repository<LocalUserBatchEnrollment>,
    private readonly userBatchEnrollmentService: UserBatchEnrollmentService,
  ) {}

  async createBatch(
    data: Partial<Batch>,
    user: AuthenticatedUser,
  ): Promise<Batch> {
    if (user.role !== 'admin') {
      throw new ForbiddenException('Only admins can create batches.');
    }

    // Fetch the school entity to ensure it exists and get complete data
    const school = await this.schoolRepository.findOne({
      where: { id: user.school_id },
    });

    if (!school) {
      throw new NotFoundException('School not found.');
    }

    // Check if batch with the same name already exists in this school
    const existingBatch = await this.batchRepository.findOne({
      where: {
        name: data.name,
        school: { id: school.id },
      },
    });

    if (existingBatch) {
      throw new ConflictException(
        `Batch with name '${data.name}' already exists in this school.`,
      );
    }

    // Create batch with the complete school entity
    const batch = this.batchRepository.create({
      ...data,
      school,
      school_id: school.id, // Set school_id for direct access
      universal_id: uuidv4(), // Generate unique universal identifier for sync
      sync_status: 'pending', // Mark as pending for synchronization
    });

    return this.batchRepository.save(batch);
  }

  async findAll(user: AuthenticatedUser): Promise<Batch[]> {
    if (user.role === 'admin') {
      return this.batchRepository.find({
        relations: ['school'],
        order: { created_at: 'DESC' },
      });
    }
    if (user.role === 'teacher') {
      return this.batchRepository.find({
        where: { school: { id: user.school_id } },
        relations: ['school'],
        order: { created_at: 'DESC' },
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
      relations: ['school'],
    });
    if (!batch) {
      throw new NotFoundException('Batch not found.');
    }
    if (user.role === 'admin' || batch.school.id === user.school_id) {
      return batch;
    }
    throw new ForbiddenException('Access denied.');
  }

  async updateBatch(
    id: string,
    data: Partial<Batch>,
    user: AuthenticatedUser,
  ): Promise<Batch> {
    const batch = await this.findById(id, user);
    if (!batch) {
      throw new NotFoundException('Batch not found.');
    }
    if (user.role !== 'admin') {
      throw new ForbiddenException('Only admins can update batches.');
    }

    if (data.name !== undefined && data.name !== null) {
      data.name = data.name.trim();
      if (!data.name) throw new BadRequestException('Batch name is required.');
    }

    // Check if we're updating the name and if it conflicts with existing batches
    if (data.name && data.name !== batch.name) {
      const existingBatch = await this.batchRepository.findOne({
        where: {
          name: data.name,
          school: { id: batch.school.id },
        },
      });

      if (existingBatch && existingBatch.id !== id) {
        throw new ConflictException(
          `Batch with name '${data.name}' already exists in this school.`,
        );
      }
    }

    await this.batchRepository.update(id, {
      ...data,
      sync_status: 'pending', // Mark as pending for synchronization after update
      updated_at: new Date(),
    });
    return this.findById(id, user);
  }

  async deleteBatch(id: string, user: AuthenticatedUser): Promise<boolean> {
    const batch = await this.findById(id, user);
    if (!batch) {
      throw new NotFoundException('Batch not found.');
    }
    if (user.role !== 'admin') {
      throw new ForbiddenException('Only admins can delete batches.');
    }
    // Students keep their account and results, they only leave the batch
    const now = new Date();
    await this.batchRepository.manager.transaction(async (em) => {
      await em.update(
        LocalUserBatchEnrollment,
        { batch_id: id, deleted_at: IsNull() },
        { deleted_at: now, updated_at: now },
      );
      await em.update(Batch, id, {
        name: deletedBatchName(batch),
        deleted_at: now,
        updated_at: now,
        sync_status: 'pending',
      });
    });
    return true;
  }

  /**
   * Moves the selected active students of a batch + academic year into
   * another batch and year. Their old place is marked completed (kept as
   * history, hidden from lists); accounts, login IDs and results are not
   * touched. Joining a year that already has students gives them the same
   * content as those students.
   */
  async promoteBatch(
    input: PromoteBatchInput,
    user: AuthenticatedUser,
  ): Promise<PromoteBatchResult> {
    if (user.role !== 'admin') {
      throw new ForbiddenException('Only admins can promote batches.');
    }
    let newName: string | undefined;
    try {
      newName = checkPromoteInput(input);
    } catch (err) {
      throw new BadRequestException(err.message);
    }
    const from = await this.batchRepository.findOne({
      where: { id: input.from_batch_id, school: { id: user.school_id } },
    });
    if (!from) throw new NotFoundException('Batch not found.');

    return this.batchRepository.manager.transaction(async (em) => {
      const cls = input.class_id
        ? await em.findOne(Class, {
            where: { id: input.class_id, school: { id: user.school_id } },
          })
        : null;
      if (input.class_id && !cls) {
        throw new BadRequestException('Class not found in this school.');
      }

      const old = await em.find(LocalUserBatchEnrollment, {
        where: {
          batch: { id: from.id },
          academic_year: input.from_academic_year,
          status: 'active',
        },
        relations: ['user', 'user.role'],
      });
      const all = old.filter((e) => e.user?.role?.name === 'student');
      let students: LocalUserBatchEnrollment[];
      try {
        students = pickSelected(all, (e) => e.user.id, input.user_ids);
      } catch (err) {
        throw new BadRequestException(err.message);
      }
      if (!students.length) {
        throw new BadRequestException(
          `No active students in '${from.name}' for ${input.from_academic_year}.`,
        );
      }

      // Target batch: an existing one of this school or a new one
      let to: Batch | null;
      if (newName) {
        if (await em.findOne(Batch, { where: { name: newName, school: { id: user.school_id } } })) {
          throw new ConflictException(
            `Batch with name '${newName}' already exists. Choose it from the list instead.`,
          );
        }
        const school = await em.findOne(School, { where: { id: user.school_id } });
        to = await em.save(
          em.create(Batch, {
            name: newName,
            school,
            school_id: school.id,
            universal_id: uuidv4(),
            sync_status: 'pending',
          }),
        );
      } else {
        to = await em.findOne(Batch, {
          where: { id: input.to_batch_id, school: { id: user.school_id } },
        });
        if (!to) throw new NotFoundException('New batch not found.');
      }

      const userIds = students.map((e) => e.user.id);
      // What the students already in the target batch and year study
      const shared: PromoteContentPath[] = newName
        ? []
        : await em.query(BATCH_CONTENT_SQL, [to.id, input.to_academic_year, userIds]);
      const paths: PromoteContentPath[] = [...shared];
      if (cls && !paths.some((p) => p.class_id === cls.id)) {
        paths.unshift({
          class_id: cls.id,
          subject_id: null,
          topic_id: null,
          sub_topic_id: null,
          deep_topic_id: null,
        });
      }

      if (!paths.length) throw new BadRequestException(noClassMessage(newName, to.name, input.to_academic_year));

      const already = new Set(
        (
          await em.find(LocalUserBatchEnrollment, {
            where: { batch: { id: to.id }, user: { id: In(userIds) }, status: 'active' },
            relations: ['user'],
          })
        ).map((e) => e.user.id),
      );

      const now = new Date();
      await em.update(
        LocalUserBatchEnrollment,
        { id: In(students.map((e) => e.id)) },
        { status: 'completed', completed_at: now, sync_status: 'pending', updated_at: now },
      );
      for (const e of students) {
        if (already.has(e.user.id)) continue;
        await this.userBatchEnrollmentService.createEnrollmentWithTransaction(
          { user_id: e.user.id, batch_id: to.id, academic_year: input.to_academic_year },
          user,
          em,
        );
      }

      // Classes: end the old ones (results stay), keep the new year's ones
      if (input.end_old_classes) {
        const keep = [...new Set(paths.map((p) => p.class_id))];
        await em.update(
          LocalUserClassEnrollment,
          {
            user_id: In(userIds),
            is_current: true,
            ...(keep.length ? { class_id: Not(In(keep)) } : {}),
          },
          { is_current: false, end_date: now, sync_status: 'pending', updated_at: now },
        );
      }
      if (paths.length) {
        const current = await em.find(LocalUserClassEnrollment, {
          where: { user_id: In(userIds), is_current: true },
        });
        const have = new Set(current.map((c) => `${c.user_id}|${pathKey(c)}`));
        const users = await em.find(User, { where: { id: In(userIds) } });
        const rows = [];
        for (const u of users) {
          for (const p of paths) {
            const k = `${u.id}|${pathKey(p)}`;
            if (have.has(k)) continue;
            have.add(k);
            rows.push(
              em.create(LocalUserClassEnrollment, {
                universal_id: u.universal_id,
                user_id: u.id,
                school_id: user.school_id,
                class_id: p.class_id,
                subject_id: p.subject_id,
                topic_id: p.topic_id,
                sub_topic_id: p.sub_topic_id,
                deep_topic_id: p.deep_topic_id,
                is_current: true,
                sync_status: 'pending',
              }),
            );
          }
        }
        for (let i = 0; i < rows.length; i += 500) {
          await em.save(rows.slice(i, i + 500));
        }
      }

      return {
        batch_id: to.id,
        batch_name: to.name,
        moved: students.length - already.size,
        already_there: already.size,
        content_copied: shared.length,
        left_behind: all.length - students.length,
      };
    });
  }

  /**
   * Get all academic years for a specific batch
   * Returns distinct academic years from all enrollments in the batch
   */
  async getBatchAcademicYears(
    batchId: string,
    user: AuthenticatedUser,
  ): Promise<string[]> {
    // Verify batch exists and user has access
    const batch = await this.findById(batchId, user);
    if (!batch) {
      throw new NotFoundException('Batch not found');
    }

    // Get distinct academic years from enrollments
    const enrollments = await this.userBatchEnrollmentService.getEnrollments(
      { batch_id: batchId },
      user,
    );

    // Years that still have active members; finished (promoted) years are hidden
    const academicYears = [
      ...new Set(
        enrollments
          .filter((enrollment) => enrollment.status === 'active')
          .map((enrollment) => enrollment.academic_year),
      ),
    ].sort();

    return academicYears;
  }

  /**
   * Get all academic years with batch information
   * Optionally filter by specific batch IDs
   */
  async getAllAcademicYears(
    batchIds?: string[],
    user?: AuthenticatedUser,
  ): Promise<LocalAcademicYearDto[]> {
    let query = this.userBatchEnrollmentRepository
      .createQueryBuilder('enrollment')
      .leftJoin('enrollment.batch', 'batch')
      .select('enrollment.batch_id', 'batch_id')
      .addSelect('enrollment.academic_year', 'academic_year')
      .addSelect('batch.name', 'batch_name')
      .groupBy('enrollment.batch_id')
      .addGroupBy('enrollment.academic_year')
      .addGroupBy('batch.name')
      // Only years that still have active members
      .where(`enrollment.status = 'active'`);

    // Apply school filter if user is provided and not admin
    if (user && user.role !== 'admin' && user.school_id) {
      query = query.andWhere('enrollment.school_id = :schoolId', {
        schoolId: user.school_id,
      });
    }

    // Apply batch filter if provided
    if (batchIds && batchIds.length > 0) {
      const condition = user && user.role !== 'admin' && user.school_id 
        ? 'AND enrollment.batch_id IN (:...batchIds)'
        : 'enrollment.batch_id IN (:...batchIds)';
      
      if (user && user.role !== 'admin' && user.school_id) {
        query = query.andWhere('enrollment.batch_id IN (:...batchIds)', { batchIds });
      } else {
        query = query.andWhere('enrollment.batch_id IN (:...batchIds)', { batchIds });
      }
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

  /**
   * Get all users for a specific batch with enrollment details
   * Optionally filter by academic years array
   */
  async getBatchUsers(
    batchId: string,
    academicYears?: string[],
    user?: AuthenticatedUser,
  ): Promise<any[]> {
    // Verify batch exists and user has access
    const batch = await this.findById(batchId, user);
    if (!batch) {
      throw new NotFoundException('Batch not found');
    }

    // Build filter object
    const filter: any = { batch_id: batchId };

    // Get enrollments with user details
    const enrollments = await this.userBatchEnrollmentService.getEnrollments(
      filter,
      user,
    );

    // Filter by academic years if provided
    let filteredEnrollments = enrollments;
    if (academicYears && academicYears.length > 0) {
      filteredEnrollments = enrollments.filter((enrollment) =>
        academicYears.includes(enrollment.academic_year),
      );
    }

    // Transform data to include both user and enrollment details
    return filteredEnrollments.map((enrollment) => ({
      // User details
      userId: enrollment.user?.id || '',
      email: enrollment.user?.email || '',
      loginId: enrollment.user?.login_id || null,
      role: enrollment.user?.role?.name || null,
      firstName: enrollment.user?.first_name || '',
      lastName: enrollment.user?.last_name || '',
      // Enrollment details
      enrollmentId: enrollment.id,
      academicYear: enrollment.academic_year,
      enrolledAt: enrollment.enrolled_at,
      completedAt: enrollment.completed_at,
      status: enrollment.status,
      syncStatus: enrollment.sync_status,
      // Batch details
      batchId: enrollment.batch?.id || batchId,
      batchName: enrollment.batch?.name || batch.name,
    }));
  }

  /**
   * Get batches enrolled for a specific class
   * Returns unique users with their batch enrollment information
   */
  async getBatchesEnrolledForClass(
    classId: number,
    academicYears?: string[],
    user?: AuthenticatedUser,
  ) {
    return this.getBatchesEnrolledForEntity(
      'class_id',
      classId,
      academicYears,
      user,
    );
  } /**
   * Get batches enrolled for a specific subject
   */
  async getBatchesEnrolledForSubject(
    subjectId: number,
    academicYears?: string[],
    user?: AuthenticatedUser,
  ) {
    return this.getBatchesEnrolledForEntity(
      'subject_id',
      subjectId,
      academicYears,
      user,
    );
  } /**
   * Get batches enrolled for a specific topic
   */
  async getBatchesEnrolledForTopic(
    topicId: number,
    academicYears?: string[],
    user?: AuthenticatedUser,
  ) {
    return this.getBatchesEnrolledForEntity(
      'topic_id',
      topicId,
      academicYears,
      user,
    );
  } /**
   * Get batches enrolled for a specific sub-topic
   */
  async getBatchesEnrolledForSubTopic(
    subTopicId: number,
    academicYears?: string[],
    user?: AuthenticatedUser,
  ) {
    return this.getBatchesEnrolledForEntity(
      'sub_topic_id',
      subTopicId,
      academicYears,
      user,
    );
  } /**
   * Get batches enrolled for a specific deep topic
   */
  async getBatchesEnrolledForDeepTopic(
    deepTopicId: number,
    academicYears?: string[],
    user?: AuthenticatedUser,
  ) {
    return this.getBatchesEnrolledForEntity(
      'deep_topic_id',
      deepTopicId,
      academicYears,
      user,
    );
  }

  /**
   * Common function to get batches enrolled for any entity type
   * @param entityField - The field to filter by (class_id, subject_id, topic_id, etc.)
   * @param entityValue - The value to filter by
   * @param academicYears - Optional academic years filter
   * @param user - Authenticated user
   * @returns Array of unique batch information
   */
  private async getBatchesEnrolledForEntity(
    entityField: string,
    entityValue: number,
    academicYears?: string[],
    user?: AuthenticatedUser,
  ) {
    // First, get users enrolled in the specific entity
    const classEnrollmentQuery = this.userClassEnrollmentRepository
      .createQueryBuilder('classEnrollment')
      .select(['classEnrollment.user_id'])
      .where(`classEnrollment.${entityField} = :entityValue`, { entityValue })
      .andWhere('classEnrollment.is_current = :isCurrent', { isCurrent: true });

    if (user?.school_id) {
      classEnrollmentQuery.andWhere('classEnrollment.school_id = :schoolId', {
        schoolId: user.school_id,
      });
    }

    const classEnrollments = await classEnrollmentQuery.getRawMany();
    const userIds = classEnrollments.map((e) => e.classEnrollment_user_id);

    if (userIds.length === 0) {
      return [];
    }

    // Then get batch enrollments for these users
    const batchQuery = this.userBatchEnrollmentRepository
      .createQueryBuilder('batchEnrollment')
      .leftJoinAndSelect('batchEnrollment.batch', 'batch')
      .where('batchEnrollment.user_id IN (:...userIds)', { userIds });

    if (academicYears && academicYears.length > 0) {
      batchQuery.andWhere(
        'batchEnrollment.academic_year IN (:...academicYears)',
        { academicYears },
      );
    }

    if (user?.school_id) {
      batchQuery.andWhere('batchEnrollment.school_id = :schoolId', {
        schoolId: user.school_id,
      });
    }

    const batchEnrollments = await batchQuery.getMany();

    // Count how many students in each batch have this entity enrollment
    const countMap = new Map<string, { batch: any; academicYear: string; count: number }>();

    for (const enrollment of batchEnrollments) {
      const batch = enrollment.batch;
      const academicYear = enrollment.academic_year;

      if (!batch) continue;

      const uniqueKey = `${batch.id}-${academicYear}`;
      const existing = countMap.get(uniqueKey);
      if (existing) {
        existing.count += 1;
      } else {
        countMap.set(uniqueKey, {
          batch,
          academicYear,
          count: 1,
        });
      }
    }

    // Only include batches where at least 50% of active students have this enrollment (consensus)
    const result = [];
    for (const entry of countMap.values()) {
      const activeStudents = await this.userBatchEnrollmentService.getActiveStudentsInBatch(
        entry.batch.id,
        entry.academicYear,
      );
      const totalStudents = activeStudents?.length || 0;
      if (totalStudents === 0 || entry.count / totalStudents >= 0.5) {
        result.push({
          batchId: entry.batch.id,
          batchName: entry.batch.name,
          academicYear: entry.academicYear,
        });
      }
    }

    return result;
  }
}
