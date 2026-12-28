import {
  Injectable,
  Logger,
  NotFoundException,
  OnModuleInit,
  UnauthorizedException,
  BadRequestException,
  ConflictException,
  Optional,
} from '@nestjs/common';
import {
  generateNextLoginId,
  generateUniqueSchoolCode,
} from '../../common/utils/login-id.util';
import { InjectRepository, InjectDataSource } from '@nestjs/typeorm';
import { Repository, DataSource, In, IsNull } from 'typeorm';
import { User } from '../../database/entities/local/user.entity';
import { Role } from '../../database/entities/local/role.entity';
import { Batch } from '../../database/entities/local/batch.entity';
import { School } from '../../database/entities/local/school.entity';
import { CreateTeacherInput } from './dto/create-teacher.input';
import { CreateStudentInput } from './dto/create-student.input';
import { CreateTeacherResponse } from './dto/create-teacher-response.dto';
import { CreateStudentsResult } from './dto/create-students-result.dto';
import { LocalUsersResponse } from './dto/local-users-response.dto';
import { UserRole } from './dto/role.enum';
import * as bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';
import { UserBatchEnrollmentService } from './user-batch-enrollment.service';
import { ClassesService } from '../classes/classes.service';
import { EnrollmentService } from '../../common/services';
import { AuthenticatedUser } from '../../common/types';
import { SubjectsService } from '../subjects/subjects.service';
import { UpdateUserDto } from './dto/update-user.input';
import { Inject, forwardRef } from '@nestjs/common';

@Injectable()
export class UserService implements OnModuleInit {
  private readonly logger = new Logger(UserService.name);

  constructor(
    @InjectRepository(User, 'local') private userRepo: Repository<User>,
    @InjectRepository(Role, 'local') private roleRepo: Repository<Role>,
    @InjectRepository(School, 'local') private schoolRepo: Repository<School>,
    @InjectRepository(Batch, 'local') private batchRepo: Repository<Batch>,
    private enrollmentService: UserBatchEnrollmentService,
    @InjectDataSource('local') private dataSource: DataSource,
    private classesService: ClassesService,
    private classEnrollmentService: EnrollmentService,
    @Inject(forwardRef(() => SubjectsService))
    private subjectsService: SubjectsService,
    @Optional() @InjectDataSource('cloud') private cloudDataSource?: DataSource,
  ) {}

  async onModuleInit() {
    await this.backfillSchoolAndLoginIds();
  }

  private async ensureSchoolCode(school: School): Promise<string> {
    if (school.school_code) return school.school_code;
    const allSchools = await this.schoolRepo.find({ select: ['school_code'] });
    const codes = allSchools
      .map((s) => s.school_code)
      .filter(Boolean) as string[];
    const code = generateUniqueSchoolCode(school.name, codes);
    await this.schoolRepo.update({ id: school.id }, { school_code: code });
    school.school_code = code;
    return code;
  }

  async backfillSchoolAndLoginIds(): Promise<void> {
    try {
      const schools = await this.schoolRepo.find({ order: { created_at: 'ASC' } });
      for (const s of schools) {
        await this.ensureSchoolCode(s);
      }

      const usersWithoutId = await this.userRepo
        .createQueryBuilder('user')
        .leftJoinAndSelect('user.school', 'school')
        .leftJoinAndSelect('user.role', 'role')
        .where('user.login_id IS NULL')
        .andWhere('user.school_id IS NOT NULL')
        .orderBy('user.created_at', 'ASC')
        .getMany();

      for (const u of usersWithoutId) {
        if (!u.school || !u.role) continue;
        const schoolCode = await this.ensureSchoolCode(u.school);
        const loginId = await generateNextLoginId(
          this.dataSource,
          u.school.id,
          schoolCode,
          u.role.name,
        );
        await this.userRepo.update({ id: u.id }, { login_id: loginId });
        this.logger.log(`Backfilled local login_id=${loginId} for ${u.email}`);
      }
    } catch (err) {
      this.logger.warn(`Could not backfill local login_ids: ${err.message}`);
    }
  }

  // Common function to handle class assignments. If it fails, a user that was
  // only just created is removed again; an existing user is never deleted.
  private async assignClassesWithRollback(
    user: User,
    classIds: number[],
    authUser: AuthenticatedUser,
    isNewUser = true,
  ): Promise<any> {
    if (!classIds || classIds.length === 0) {
      return null;
    }

    if (!isNewUser) {
      const result = await this.classesService.assignClassesToUser(
        user.id.toString(),
        classIds,
        authUser,
      );
      // A student joining another batch usually is in the class already
      const failures = result.failures.filter(
        (f) => !f.error?.toLowerCase().includes('already enrolled'),
      );
      if (failures.length > 0) {
        throw new BadRequestException(
          `Added to the batch, but the class could not be assigned: ${failures
            .map((f) => `Class ${f.class_id}: ${f.error}`)
            .join(', ')}`,
        );
      }
      return result;
    }

    try {
      const classAssignmentResult =
        await this.classesService.assignClassesToUser(
          user.id.toString(),
          classIds,
          authUser,
        );

      // If any class assignments failed, delete the user and throw error
      if (classAssignmentResult.failures.length > 0) {
        // Rollback: Delete the created user
        await this.userRepo.delete(user.id);
        throw new BadRequestException(
          `User creation rolled back due to class assignment failures: ${classAssignmentResult.failures
            .map((f) => `Class ${f.class_id}: ${f.error}`)
            .join(', ')}`,
        );
      }

      return classAssignmentResult;
    } catch (error) {
      // Rollback: Delete the created user
      await this.userRepo.delete(user.id);
      throw new BadRequestException(
        `User creation rolled back: ${error.message}`,
      );
    }
  }

  async findAll(authUser: AuthenticatedUser, role?: string): Promise<User[]> {
    const query = this.userRepo
      .createQueryBuilder('user')
      .leftJoinAndSelect('user.school', 'school')
      .leftJoinAndSelect('user.role', 'role')
      .leftJoinAndSelect('user.batchEnrollments', 'enrollment')
      .leftJoinAndSelect('enrollment.batch', 'batch')
      .where('user.school_id = :schoolId', { schoolId: authUser.school_id })
      .andWhere('user.deleted_at IS NULL');

    // Helper to map string to UserRole
    const mapRole = (r?: string): UserRole | undefined => {
      if (!r) return undefined;
      switch (r.toUpperCase()) {
        case 'ADMIN':
          return UserRole.ADMIN;
        case 'TEACHER':
          return UserRole.TEACHER;
        case 'STUDENT':
          return UserRole.STUDENT;
        default:
          return undefined;
      }
    };

    if (authUser.role === UserRole.TEACHER) {
      // Teachers only see students
      query.andWhere('role.name = :roleName', { roleName: UserRole.STUDENT });
    } else if (authUser.role === UserRole.ADMIN) {
      const mappedRole = mapRole(role);
      if (role && !mappedRole) {
        throw new BadRequestException(
          'Invalid role argument. Use ADMIN, TEACHER, or STUDENT.',
        );
      }
      if (mappedRole === UserRole.TEACHER || mappedRole === UserRole.STUDENT) {
        query.andWhere('role.name = :roleName', { roleName: mappedRole });
      } else {
        query.andWhere('role.name IN (:...roleNames)', {
          roleNames: [UserRole.TEACHER, UserRole.STUDENT],
        });
      }
    }

    return query.getMany();
  }

  async findAllSimplified(
    authUser: AuthenticatedUser,
    role?: string,
  ): Promise<LocalUsersResponse[]> {
    const query = this.userRepo
      .createQueryBuilder('user')
      .leftJoinAndSelect('user.school', 'school')
      .leftJoinAndSelect('user.role', 'role')
      .leftJoinAndSelect('user.batchEnrollments', 'enrollment')
      .leftJoinAndSelect('enrollment.batch', 'batch')
      .leftJoinAndSelect('user.enrollments', 'classEnrollments')
      .where('user.school_id = :schoolId', { schoolId: authUser.school_id })
      .andWhere('user.deleted_at IS NULL');

    // Helper to map string to UserRole
    const mapRole = (r?: string): UserRole | undefined => {
      if (!r) return undefined;
      switch (r.toUpperCase()) {
        case 'ADMIN':
          return UserRole.ADMIN;
        case 'TEACHER':
          return UserRole.TEACHER;
        case 'STUDENT':
          return UserRole.STUDENT;
        default:
          return undefined;
      }
    };

    if (authUser.role === UserRole.TEACHER) {
      // Teachers only see students
      query.andWhere('role.name = :roleName', { roleName: UserRole.STUDENT });
    } else if (authUser.role === UserRole.ADMIN) {
      const mappedRole = mapRole(role);
      if (role && !mappedRole) {
        throw new BadRequestException(
          'Invalid role argument. Use ADMIN, TEACHER, or STUDENT.',
        );
      }
      if (mappedRole === UserRole.TEACHER || mappedRole === UserRole.STUDENT) {
        query.andWhere('role.name = :roleName', { roleName: mappedRole });
      } else {
        query.andWhere('role.name IN (:...roleNames)', {
          roleNames: [UserRole.TEACHER, UserRole.STUDENT],
        });
      }
    }

    const users = await query.getMany();

    // Transform the data to match the simplified DTO structure
    return users.map((user) => this.transformUserToSimplifiedResponse(user));
  }

  /**
   * The account someone is logging in to. School admins, teachers and
   * students log in with their login ID only; only a super admin (who has no
   * login ID, and normally only exists on the cloud) may use an email.
   */
  async findByIdentifier(identifier: string): Promise<User | null> {
    if (!identifier) return null;
    const clean = identifier.trim();

    const byLoginId = await this.userRepo
      .createQueryBuilder('user')
      .leftJoinAndSelect('user.role', 'role')
      .leftJoinAndSelect('user.school', 'school')
      .leftJoinAndSelect('user.batchEnrollments', 'batchEnrollments')
      .leftJoinAndSelect('batchEnrollments.batch', 'batch')
      .where('LOWER(user.login_id) = LOWER(:id)', { id: clean })
      .getOne();

    if (byLoginId) return byLoginId;

    const byEmail = await this.findByEmail(clean);
    return byEmail?.role?.name === 'superadmin' ? byEmail : null;
  }

  async findByEmail(email: string): Promise<User | null> {
    if (!email) return null;
    const cleanEmail = email.trim().toLowerCase();

    let user = await this.userRepo
      .createQueryBuilder('user')
      .leftJoinAndSelect('user.role', 'role')
      .leftJoinAndSelect('user.school', 'school')
      .leftJoinAndSelect('user.batchEnrollments', 'batchEnrollments')
      .leftJoinAndSelect('batchEnrollments.batch', 'batch')
      .where('LOWER(user.email) = LOWER(:email)', { email: cleanEmail })
      .getOne();

    if (!user && (cleanEmail === 'admin' || cleanEmail === 'superadmin')) {
      user = await this.userRepo
        .createQueryBuilder('user')
        .leftJoinAndSelect('user.role', 'role')
        .leftJoinAndSelect('user.school', 'school')
        .leftJoinAndSelect('user.batchEnrollments', 'batchEnrollments')
        .leftJoinAndSelect('batchEnrollments.batch', 'batch')
        .where('LOWER(user.email) LIKE :pattern', { pattern: `%${cleanEmail}%` })
        .getOne();
    }

    return user;
  }

  // Helper method to transform User entity to LocalUsersResponse DTO
  private transformUserToSimplifiedResponse(user: User): LocalUsersResponse {
    return {
      id: user.id,
      universal_id: user.universal_id,
      login_id: user.login_id,
      school: user.school
        ? {
            id: user.school.id,
            name: user.school.name,
            sync_status: user.school.sync_status,
            created_at: user.school.created_at,
            updated_at: user.school.updated_at,
            deleted_at: user.school.deleted_at,
          }
        : undefined,
      batchEnrollments: user.batchEnrollments?.map((enrollment) => ({
        id: enrollment.id,
        academic_year: enrollment.academic_year,
        enrolled_at: enrollment.enrolled_at,
        completed_at: enrollment.completed_at,
        status: enrollment.status,
        sync_status: enrollment.sync_status,
        created_at: enrollment.created_at,
        updated_at: enrollment.updated_at,
        deleted_at: enrollment.deleted_at,
        batch: {
          id: enrollment.batch.id,
          name: enrollment.batch.name,
          created_at: enrollment.batch.created_at,
          updated_at: enrollment.batch.updated_at,
        },
      })),
      role: {
        id: user.role.id,
        name: user.role.name,
        sync_status: user.role.sync_status,
      },
      email: user.email,
      first_name: user.first_name,
      last_name: user.last_name,
      phone_number: user.phone_number,
      is_active: user.is_active,
      is_verified: user.is_verified,
      sync_status: user.sync_status,
      created_at: user.created_at,
      updated_at: user.updated_at,
      deleted_at: user.deleted_at,
      // enrollments: user.enrollments?.map((enrollment) => ({
      //   id: enrollment.id,
      //   class_id: enrollment.class_id,
      //   subject_id: enrollment.subject_id,
      //   topic_id: enrollment.topic_id,
      //   sub_topic_id: enrollment.sub_topic_id,
      //   deep_topic_id: enrollment.deep_topic_id,
      //   start_date: enrollment.start_date,
      //   end_date: enrollment.end_date,
      //   created_at: enrollment.created_at,
      //   updated_at: enrollment.updated_at,
      //   deleted_at: enrollment.deleted_at,
      //   sync_status: enrollment.sync_status,
      // })),
    };
  }

  // School Admin creates Teacher with optional class assignments
  async createTeacher(
    input: CreateTeacherInput,
    authUser: AuthenticatedUser,
  ): Promise<CreateTeacherResponse> {
    // Verify admin role
    if (authUser.role !== 'admin') {
      throw new UnauthorizedException('Only school admins can create teachers');
    }

    // Start transaction for atomic operation
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const role = await queryRunner.manager.findOne(Role, {
        where: { name: 'teacher' },
      });
      if (!role) {
        throw new NotFoundException('Teacher role not found');
      }

      // Verify school exists
      const school = await queryRunner.manager.findOne(School, {
        where: { id: authUser.school_id },
      });
      if (!school) {
        throw new NotFoundException('School not found');
      }

      const schoolCode = await this.ensureSchoolCode(school);
      const loginId = await generateNextLoginId(
        this.dataSource,
        school.id,
        schoolCode,
        'teacher',
      );

      // Create the teacher user
      const hashedPassword = await bcrypt.hash(input.password, 10);
      const user = queryRunner.manager.create(User, {
        email: input.email,
        first_name: input.first_name,
        last_name: input.last_name,
        phone_number: input.phone_number?.trim() || null,
        password: hashedPassword,
        school,
        role,
        universal_id: uuidv4(),
        login_id: loginId,
      });

      const savedUser = await queryRunner.manager.save(User, user);

      // Load the user with all relations for the response
      const userWithRelations = await queryRunner.manager.findOne(User, {
        where: { id: savedUser.id },
        relations: [
          'role',
          'school',
          'batchEnrollments',
          'batchEnrollments.batch',
          'enrollments',
        ],
      });

      // Commit transaction for user creation first
      await queryRunner.commitTransaction();

      // Assign classes if provided (after user creation is committed)
      const classAssignmentResult = await this.assignClassesWithRollback(
        userWithRelations,
        input.class_ids,
        authUser,
      );

      // Assign subjects if provided
      if (input.subject_ids && input.subject_ids.length > 0) {
        try {
          await this.subjectsService.assignSubjectToTeacher(
            userWithRelations.id,
            input.subject_ids,
            authUser,
          );
        } catch (subErr) {
          console.error('Error assigning subjects to teacher upon creation:', subErr);
        }
      }

      return {
        user: this.transformUserToSimplifiedResponse(userWithRelations),
        classAssignments: classAssignmentResult,
      };
    } catch (error) {
      // Rollback transaction on any error
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      // Release query runner
      await queryRunner.release();
    }
  }

  // Batch create students with atomic transaction (all-or-nothing)
  async createStudents(
    inputs: CreateStudentInput[],
    authUser: AuthenticatedUser,
  ): Promise<CreateStudentsResult> {
    // Verify admin or teacher role upfront
    if (!['admin', 'teacher'].includes(authUser.role)) {
      throw new UnauthorizedException(
        'Only admins and teachers can create students',
      );
    }

    // Pre-validate all inputs before starting transaction
    const validationErrors = [];

    for (let i = 0; i < inputs.length; i++) {
      const input = inputs[i];

      // Validate academic_year format
      if (input.academic_year) {
        const academicYearRegex = /^\d{4}-\d{4}$/;
        if (!academicYearRegex.test(input.academic_year)) {
          validationErrors.push({
            index: i,
            email: input.email,
            error:
              'academic_year must be in format YYYY-YYYY (e.g., "2024-2025")',
          });
          continue;
        }

        const [startYear, endYear] = input.academic_year.split('-').map(Number);
        if (endYear !== startYear + 1) {
          validationErrors.push({
            index: i,
            email: input.email,
            error: 'Invalid academic year. End year must be start year + 1',
          });
          continue;
        }
      }

      // Note: duplicate emails are allowed because each student gets a unique sequential login_id (e.g. GW-S0001)
    }

    // If any validation errors, return them without creating any students
    if (validationErrors.length > 0) {
      return {
        success: [],
        failures: validationErrors,
        totalAttempted: inputs.length,
        successCount: 0,
        failureCount: validationErrors.length,
      };
    }

    // Get required entities upfront
    const studentRole = await this.roleRepo.findOne({
      where: { name: 'student' },
    });
    if (!studentRole) {
      throw new NotFoundException('Student role not found');
    }

    const school = await this.schoolRepo.findOneBy({ id: authUser.school_id });
    if (!school) {
      throw new NotFoundException('School not found');
    }

    // Validate all batch IDs exist
    const batchIds = [...new Set(inputs.map((input) => input.batch_id))];
    const batches = await this.batchRepo.findByIds(batchIds);

    if (batches.length !== batchIds.length) {
      const foundBatchIds = batches.map((b) => b.id);
      const missingBatchIds = batchIds.filter(
        (id) => !foundBatchIds.includes(id),
      );
      throw new BadRequestException(
        `Batch(es) not found: ${missingBatchIds.join(', ')}`,
      );
    }

    // Check for existing users in this school
    const emails = inputs.map((input) => input.email);
    const existingUsers = await this.userRepo.find({
      where: {
        email: In(emails),
        school: { id: authUser.school_id },
        deleted_at: IsNull(),
      },
      relations: ['batchEnrollments', 'batchEnrollments.batch'],
    });

    // Start atomic transaction
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const processedUsers = [];
      const enrollmentErrors = [];

      const schoolCode = await this.ensureSchoolCode(school);
      let newStudentOffset = 0;

      // Process each input
      for (let i = 0; i < inputs.length; i++) {
        const input = inputs[i];

        // Match existing student only if email AND full name match (so same-email different students get separate login_ids)
        const existingUser = existingUsers.find(
          (user) =>
            user.email === input.email &&
            user.first_name?.toLowerCase() === input.first_name?.toLowerCase() &&
            user.last_name?.toLowerCase() === input.last_name?.toLowerCase(),
        );

        if (existingUser) {
          // User exists - check if they're already enrolled in this batch + academic year
          const existingEnrollment = existingUser.batchEnrollments?.find(
            (enrollment) =>
              enrollment.batch?.id === input.batch_id &&
              enrollment.academic_year === input.academic_year,
          );

          if (existingEnrollment) {
            // Case 4: Same batch + same academic year → Skip (already enrolled)
            enrollmentErrors.push({
              index: i,
              email: input.email,
              error: `User '${input.email}' is already enrolled in this batch for academic year '${input.academic_year}'.`,
            });
            continue;
          } else {
            // Cases 1, 2, 3: Different batch OR different academic year → Create new enrollment
            await this.enrollmentService.createEnrollmentWithTransaction(
              {
                user_id: existingUser.id,
                batch_id: input.batch_id,
                academic_year: input.academic_year,
                status: 'active',
              },
              {
                id: authUser.id.toString(),
                email: authUser.email,
                role: authUser.role,
                school_id: authUser.school_id,
              },
              queryRunner.manager,
            );

            processedUsers.push(existingUser);
          }
        } else {
          // User doesn't exist, create new user with unique sequential login_id
          const hashedPassword = await bcrypt.hash(input.password, 10);
          const loginId = await generateNextLoginId(
            this.dataSource,
            school.id,
            schoolCode,
            'student',
            newStudentOffset++,
          );

          const user = this.userRepo.create({
            email: input.email,
            first_name: input.first_name,
            last_name: input.last_name,
            phone_number: input.phone_number?.trim() || null,
            password: hashedPassword,
            school,
            role: studentRole,
            universal_id: uuidv4(),
            login_id: loginId,
          });

          const savedUser = await queryRunner.manager.save(User, user);

          // Create batch enrollment for new user
          await this.enrollmentService.createEnrollmentWithTransaction(
            {
              user_id: savedUser.id,
              batch_id: input.batch_id,
              academic_year: input.academic_year,
              status: 'active',
            },
            {
              id: authUser.id.toString(),
              email: authUser.email,
              role: authUser.role,
              school_id: authUser.school_id,
            },
            queryRunner.manager,
          );

          processedUsers.push(savedUser);
        }
      }

      // If there are enrollment errors, rollback and return them
      if (enrollmentErrors.length > 0) {
        await queryRunner.rollbackTransaction();

        return {
          success: [],
          failures: enrollmentErrors,
          totalAttempted: inputs.length,
          successCount: 0,
          failureCount: enrollmentErrors.length,
        };
      }

      // Commit transaction - all processing completed successfully
      await queryRunner.commitTransaction();

      // Now assign classes for all processed users (with individual rollback handling)
      const successfulUsers = [];
      const classAssignmentFailures = [];

      for (let i = 0; i < processedUsers.length; i++) {
        const user = processedUsers[i];
        const originalInput = inputs[i];
        const isNewUser = !existingUsers.some((u) => u.id === user.id);

        try {
          // Class assignment is optional for students
          if (originalInput.class_id) {
            await this.assignClassesWithRollback(
              user,
              [originalInput.class_id],
              authUser,
              isNewUser,
            );
          }

          // Auto-assign only classes/subjects that are already assigned to this batch
          // (look at what other students in the same batch+academic_year have)
          if (originalInput.batch_id) {
            try {
              const params: any[] = [
                originalInput.batch_id,
                originalInput.academic_year,
                user.id,
              ];
              let classFilter = '';
              if (originalInput.class_id) {
                params.push(originalInput.class_id);
                classFilter = `AND uce.class_id = $4`;
              }

              const batchEnrollments: { class_id: number; subject_id: number | null }[] =
                await this.dataSource.query(
                  `SELECT DISTINCT uce.class_id, uce.subject_id
                   FROM user_class_enrollment uce
                   INNER JOIN user_batch_enrollment ube ON ube.user_id = uce.user_id
                   WHERE ube.batch_id = $1
                     AND ube.academic_year = $2
                     AND uce.is_current = true
                     AND uce.user_id != $3
                     ${classFilter}`,
                  params,
                );

              // If class_id wasn't explicitly provided, assign any classes found in the batch first
              if (!originalInput.class_id) {
                const batchClassIds = [
                  ...new Set(
                    batchEnrollments
                      .map((r) => r.class_id)
                      .filter((id) => id != null),
                  ),
                ];
                if (batchClassIds.length > 0) {
                  await this.assignClassesWithRollback(
                    user,
                    batchClassIds,
                    authUser,
                    isNewUser,
                  );
                }
              }

              // Find subjects assigned to the majority of students in this batch (at least 50% of enrolled students)
              // This prevents a single mistakenly assigned student from leaking unexpected subjects to new batch members
              const totalActiveStudentsResult = await this.dataSource.query(
                `SELECT count(DISTINCT ube.user_id) as count
                 FROM user_batch_enrollment ube
                 WHERE ube.batch_id = $1
                   AND ube.academic_year = $2
                   AND ube.user_id != $3`,
                [originalInput.batch_id, originalInput.academic_year, user.id],
              );
              const totalOtherStudents = Number(totalActiveStudentsResult[0]?.count || 0);
              const minThreshold = totalOtherStudents > 0 ? Math.ceil(totalOtherStudents * 0.5) : 1;

              const batchSubjectRows: {
                subject_id: number;
                class_id: number;
                student_count: string | number;
                has_topics: boolean;
              }[] = await this.dataSource.query(
                `SELECT uce.subject_id,
                        uce.class_id,
                        COUNT(DISTINCT ube.user_id) as student_count,
                        BOOL_OR(uce.topic_id IS NOT NULL) as has_topics
                 FROM user_class_enrollment uce
                 INNER JOIN user_batch_enrollment ube ON ube.user_id = uce.user_id
                 WHERE ube.batch_id = $1
                   AND ube.academic_year = $2
                   AND uce.is_current = true
                   AND uce.user_id != $3
                   AND uce.subject_id IS NOT NULL
                   ${classFilter}
                 GROUP BY uce.subject_id, uce.class_id`,
                params,
              );

              for (const row of batchSubjectRows) {
                const count = Number(row.student_count);
                if (count >= minThreshold) {
                  try {
                    await this.subjectsService.assignSubjectToUser(
                      user.id,
                      row.subject_id,
                      authUser,
                    );
                  } catch (subErr) {
                    if (!subErr?.message?.toLowerCase().includes('already enrolled')) {
                      console.warn(
                        `Auto-assign subject ${row.subject_id} to student ${user.id} failed:`,
                        subErr.message,
                      );
                    }
                  }

                  if (row.has_topics) {
                    try {
                      await this.subjectsService.assignAllSubjectContentsToStudent(
                        user.id,
                        row.subject_id,
                        row.class_id,
                        authUser,
                      );
                    } catch (topicErr) {
                      console.warn(
                        `Auto-assign topics for subject ${row.subject_id} to student ${user.id} failed:`,
                        topicErr.message,
                      );
                    }
                  }
                }
              }
            } catch (subjectsErr) {
              console.warn(
                `Could not fetch batch subjects for batch ${originalInput.batch_id}:`,
                subjectsErr.message,
              );
            }
          }

          successfulUsers.push(user.id);
        } catch (error) {
          classAssignmentFailures.push({
            index: i,
            email: originalInput.email,
            error: error.message,
          });
        }
      }

      // Fetch complete user details with enrollments and class information
      const finalSuccessUsers = await this.userRepo.find({
        where: {
          id: In(successfulUsers),
        },
        relations: [
          'role',
          'school',
          'batchEnrollments',
          'batchEnrollments.batch',
          'enrollments',
          'enrollments.class',
          'enrollments.subject',
          'enrollments.topic',
          'enrollments.subTopic',
          'enrollments.deepTopic',
        ],
        order: {
          created_at: 'DESC',
        },
      });

      return {
        success: finalSuccessUsers.map((user) =>
          this.transformUserToSimplifiedResponse(user),
        ),
        failures: classAssignmentFailures,
        totalAttempted: inputs.length,
        successCount: finalSuccessUsers.length,
        failureCount: classAssignmentFailures.length,
      };
    } catch (error) {
      // Rollback transaction - no students will be created
      await queryRunner.rollbackTransaction();

      return {
        success: [],
        failures: inputs.map((input, index) => ({
          index,
          email: input.email,
          error: `Transaction failed: ${error.message}`,
        })),
        totalAttempted: inputs.length,
        successCount: 0,
        failureCount: inputs.length,
      };
    } finally {
      await queryRunner.release();
    }
  }

  async assignTeacherCurriculum(
    user_id: string,
    class_ids: number[],
    subject_ids: number[],
    authUser: AuthenticatedUser,
  ): Promise<boolean> {
    if (authUser.role !== 'admin') {
      throw new UnauthorizedException('Only admins can assign curriculum to teachers');
    }

    const user = await this.userRepo.findOne({
      where: { id: user_id, school: { id: authUser.school_id } },
      relations: ['role'],
    });

    if (!user || user.role.name !== 'teacher') {
      throw new NotFoundException('Teacher not found in your school');
    }

    // 1. Reconcile Classes
    const currentClassEnrollments = await this.dataSource.query(
      `SELECT DISTINCT class_id FROM user_class_enrollment WHERE user_id = $1 AND is_current = true`,
      [user_id],
    );
    const currentClassIds: number[] = currentClassEnrollments.map((r: any) => Number(r.class_id));

    // Classes to remove
    const classesToRemove = currentClassIds.filter((cid) => !class_ids.includes(cid));
    if (classesToRemove.length > 0) {
      await this.dataSource.query(
        `DELETE FROM user_class_enrollment WHERE user_id = $1 AND class_id = ANY($2)`,
        [user_id, classesToRemove],
      );
    }

    // Classes to add
    const classesToAdd = class_ids.filter((cid) => !currentClassIds.includes(cid));
    if (classesToAdd.length > 0) {
      await this.classesService.assignClassesToUser(user_id, classesToAdd, authUser);
    }

    // 2. Reconcile Subjects
    const currentSubjectEnrollments = await this.dataSource.query(
      `SELECT DISTINCT subject_id FROM user_class_enrollment WHERE user_id = $1 AND subject_id IS NOT NULL AND is_current = true`,
      [user_id],
    );
    const currentSubjectIds: number[] = currentSubjectEnrollments.map((r: any) => Number(r.subject_id));

    // Subjects to remove
    const subjectsToRemove = currentSubjectIds.filter((sid) => !subject_ids.includes(sid));
    if (subjectsToRemove.length > 0) {
      await this.dataSource.query(
        `DELETE FROM user_class_enrollment WHERE user_id = $1 AND subject_id = ANY($2)`,
        [user_id, subjectsToRemove],
      );
    }

    // Subjects to add
    const subjectsToAdd = subject_ids.filter((sid) => !currentSubjectIds.includes(sid));
    if (subjectsToAdd.length > 0) {
      await this.subjectsService.assignSubjectToTeacher(user_id, subjectsToAdd, authUser);
    }

    return true;
  }

  /**
   * Makes a student's current classes and subjects exactly the given ones.
   * Removed ones are ended (not deleted) so the change syncs and the
   * student's answers and results stay.
   */
  async assignStudentCurriculum(
    user_id: string,
    class_ids: number[],
    subject_ids: number[],
    authUser: AuthenticatedUser,
  ): Promise<boolean> {
    if (authUser.role !== 'admin') {
      throw new UnauthorizedException('Only admins can change a student\'s classes and subjects');
    }
    const user = await this.userRepo.findOne({
      where: { id: user_id, school: { id: authUser.school_id } },
      relations: ['role'],
    });
    if (!user || user.role.name !== 'student') {
      throw new NotFoundException('Student not found in your school');
    }
    const classIds = [...new Set(class_ids.map(Number))];
    const subjectIds = [...new Set(subject_ids.map(Number))];
    const subjects: { subject_id: number; class_id: number }[] = subjectIds.length
      ? await this.dataSource.query(
          `SELECT subject_id, class_id FROM subjects WHERE subject_id = ANY($1)`,
          [subjectIds],
        )
      : [];
    const wrong = subjects.filter((s) => !classIds.includes(Number(s.class_id)));
    if (subjects.length !== subjectIds.length || wrong.length) {
      throw new BadRequestException('Each subject must belong to one of the chosen classes.');
    }

    // End what is no longer wanted (whole class, or a subject and its topics)
    await this.dataSource.query(
      `UPDATE user_class_enrollment
       SET is_current = false, end_date = now(), sync_status = 'pending', updated_at = now()
       WHERE user_id = $1 AND is_current = true AND deleted_at IS NULL
         AND (NOT (class_id = ANY($2::int[]))
              OR (subject_id IS NOT NULL AND NOT (subject_id = ANY($3::int[]))))`,
      [user_id, classIds, subjectIds],
    );

    const current: { class_id: number; subject_id: number | null }[] = await this.dataSource.query(
      `SELECT DISTINCT class_id, subject_id FROM user_class_enrollment
       WHERE user_id = $1 AND is_current = true AND deleted_at IS NULL`,
      [user_id],
    );
    const classesToAdd = classIds.filter(
      (c) => !current.some((r) => Number(r.class_id) === c && r.subject_id == null),
    );
    if (classesToAdd.length) {
      const res = await this.classesService.assignClassesToUser(user_id, classesToAdd, authUser);
      if (res.failures?.length) {
        throw new BadRequestException(res.failures.map((f) => f.error).join('; '));
      }
    }
    for (const s of subjects) {
      if (current.some((r) => Number(r.subject_id) === Number(s.subject_id))) continue;
      await this.subjectsService.assignSubjectToUser(user_id, Number(s.subject_id), authUser);
      await this.subjectsService.assignAllSubjectContentsToStudent(
        user_id,
        Number(s.subject_id),
        Number(s.class_id),
        authUser,
      );
    }
    return true;
  }

  async updateUser(
    user_id: string,
    dto: UpdateUserDto,
    authUser: AuthenticatedUser,
  ): Promise<boolean> {
    if (authUser.role !== 'admin') {
      throw new UnauthorizedException('Only admins can update users');
    }

    let user = await this.userRepo.findOne({
      where: authUser.school_id
        ? { id: user_id, school: { id: authUser.school_id } }
        : { id: user_id },
      relations: ['role'],
    });

    if (!user) {
      user = await this.userRepo.findOne({
        where: { id: user_id },
        relations: ['role'],
      });
    }

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (dto.first_name) user.first_name = dto.first_name;
    if (dto.last_name) user.last_name = dto.last_name;
    if (dto.phone_number !== undefined) {
      user.phone_number = dto.phone_number?.trim() || null;
    }
    if (dto.email_id) user.email = dto.email_id;
    if (dto.password) {
      user.password = await bcrypt.hash(dto.password, 10);
    }
    if (dto.is_active !== undefined) user.is_active = dto.is_active;
    if (dto.role) {
      const targetRole = await this.roleRepo.findOne({
        where: { name: dto.role.toLowerCase() },
      });
      if (targetRole) {
        user.role = targetRole;
      }
    }

    // Mark for sync, otherwise Push skips this edit (including new passwords)
    user.sync_status = 'pending';
    user.updated_at = new Date();

    await this.userRepo.save(user);
    return true;
  }

  /** Deletes teachers and students of the admin's school: all of them or none */
  async softDeleteUsers(
    userIds: string[],
    authUser: AuthenticatedUser,
  ): Promise<number> {
    const ids = [...new Set(userIds)];
    if (!ids.length) return 0;
    const found = await this.userRepo.count({
      where: {
        id: In(ids),
        school: { id: authUser.school_id },
        role: { name: In(['teacher', 'student']) },
      },
    });
    if (!authUser.school_id || found !== ids.length) {
      throw new NotFoundException('Some users were not found in your school');
    }
    await this.userRepo.delete({ id: In(ids) });
    return found;
  }

  async softDeleteUser(
    userId: string,
    authUser: AuthenticatedUser,
  ): Promise<boolean> {
    if (authUser.role !== 'admin') {
      throw new UnauthorizedException('Only admins can delete users');
    }

    const user = await this.userRepo.findOne({
      where: authUser.school_id
        ? { id: userId, school: { id: authUser.school_id } }
        : { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    await this.dataSource.query(
      `DELETE FROM users WHERE id = $1`,
      [userId],
    );

    if (this.cloudDataSource?.isInitialized) {
      try {
        await this.cloudDataSource.query(
          `DELETE FROM users WHERE universal_id = $1 OR email = $2`,
          [user.universal_id, user.email],
        );
      } catch (cloudErr) {
        console.warn('Could not delete user from cloud DB:', cloudErr.message);
      }
    }

    return true;
  }
}
