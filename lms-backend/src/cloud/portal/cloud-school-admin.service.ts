import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource, EntityManager, In, Not } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';
import { AuthenticatedUser } from '../../common/types';
import { generateNextLoginId } from '../../common/utils/login-id.util';
import { Batch } from '../../database/entities/cloud/batch.entity';
import { Role } from '../../database/entities/cloud/role.entity';
import { School } from '../../database/entities/cloud/school.entity';
import { User } from '../../database/entities/cloud/user.entity';
import { UserBatchEnrollment } from '../../database/entities/cloud/user-batch-enrollment.entity';
import { UserClassEnrollment } from '../../database/entities/cloud/user-class-enrollment.entity';
import { UserDeepTopicSummary } from '../../database/entities/cloud/user-deep-topic-summary.entity';
import { BatchInfoType } from '../../local/batch/types/batch-info.type';
import { BatchUserType } from '../../local/batch/types/batch-user.type';
import { LocalStudentAnalyticsResponse } from '../../local/analytics/dto/student-analytics.dto';
import { LocalStudentFiltersInput } from '../../local/students/dto/student-filters.input';
import {
  LocalPaginatedStudentsResponse,
  LocalStudentResponseDto,
} from '../../local/students/dto/student-response.dto';
import { CreateStudentInput } from '../../local/user/dto/create-student.input';
import { CreateStudentsResult } from '../../local/user/dto/create-students-result.dto';
import { CreateTeacherInput } from '../../local/user/dto/create-teacher.input';
import { CreateTeacherResponse } from '../../local/user/dto/create-teacher-response.dto';
import { LocalUsersResponse } from '../../local/user/dto/local-users-response.dto';
import { UpdateUserDto } from '../../local/user/dto/update-user.input';
import { CloudPortalService } from './cloud-portal.service';
import {
  BATCH_CONTENT_SQL,
  checkPromoteInput,
  noClassMessage,
  pickSelected,
  PromoteBatchInput,
  PromoteBatchResult,
  PromoteContentPath,
} from '../../local/batch/types/promote-batch.type';

export type ContentLevel =
  | 'class'
  | 'subject'
  | 'topic'
  | 'sub-topic'
  | 'deep-topic';

/** Position in the curriculum; levels below the assigned one are null */
interface ContentPath {
  class_id: number;
  subject_id: number | null;
  topic_id: number | null;
  sub_topic_id: number | null;
  deep_topic_id: number | null;
}

const COLUMN: Record<ContentLevel, keyof ContentPath> = {
  class: 'class_id',
  subject: 'subject_id',
  topic: 'topic_id',
  'sub-topic': 'sub_topic_id',
  'deep-topic': 'deep_topic_id',
};
const LEVELS = Object.keys(COLUMN) as ContentLevel[];

class AlreadyEnrolledError extends BadRequestException {}

/**
 * School admin/teacher operations on the cloud: the counterpart of the local
 * user, batch, curriculum-assignment and analytics services, always limited to
 * the caller's school.
 */
@Injectable()
export class CloudSchoolAdminService {
  constructor(
    @InjectDataSource('cloud') private readonly cloudDataSource: DataSource,
    private readonly portal: CloudPortalService,
  ) {}

  // ─── Users ─────────────────────────────────────────────────────────────────

  async getUsers(
    authUser: AuthenticatedUser,
    role?: string,
  ): Promise<LocalUsersResponse[]> {
    const wanted = role?.toLowerCase();
    if (wanted && !['admin', 'teacher', 'student'].includes(wanted)) {
      throw new BadRequestException(
        'Invalid role argument. Use ADMIN, TEACHER, or STUDENT.',
      );
    }
    // Same as local: teachers only see students, admins see both
    let roles = ['teacher', 'student'];
    if (authUser.role === 'teacher') roles = ['student'];
    else if (wanted === 'teacher' || wanted === 'student') roles = [wanted];
    return this.portal.listUsers(authUser.school_id, roles);
  }

  async createTeacher(
    input: CreateTeacherInput,
    authUser: AuthenticatedUser,
  ): Promise<CreateTeacherResponse> {
    await this.portal.assertCloudMode(authUser.school_id);

    const userId = await this.cloudDataSource.transaction(async (em) => {
      const user = await this.insertUser(em, input, 'teacher', authUser);
      for (const classId of input.class_ids ?? []) {
        await this.enroll(em, user, 'class', classId, authUser);
      }
      for (const subjectId of input.subject_ids ?? []) {
        await this.enrollWithContents(
          em,
          [user],
          'subject',
          subjectId,
          authUser,
        );
      }
      return user.id;
    });

    const [user] = await this.portal.listUsers(
      authUser.school_id,
      ['teacher'],
      [userId],
    );
    return {
      user,
      classAssignments: input.class_ids?.length
        ? { success: input.class_ids, failures: [] }
        : undefined,
    };
  }

  /** All-or-nothing, like the local server */
  async createStudents(
    inputs: CreateStudentInput[],
    authUser: AuthenticatedUser,
  ): Promise<CreateStudentsResult> {
    await this.portal.assertCloudMode(authUser.school_id);

    const failures: CreateStudentsResult['failures'] = [];
    const fail = (index: number, error: string) =>
      failures.push({ index, email: inputs[index].email, error });
    const failed = (): CreateStudentsResult => ({
      success: [],
      failures,
      totalAttempted: inputs.length,
      successCount: 0,
      failureCount: failures.length,
    });

    for (let i = 0; i < inputs.length; i++) {
      const year = inputs[i].academic_year;
      const [start, end] = year.split('-').map(Number);
      if (!/^\d{4}-\d{4}$/.test(year) || end !== start + 1) {
        fail(
          i,
          'academic_year must be in format YYYY-YYYY (e.g., "2024-2025")',
        );
      }
    }
    if (failures.length) return failed();
    for (const batchId of new Set(inputs.map((i) => i.batch_id))) {
      await this.getBatch(batchId, authUser);
    }

    const ids: string[] = [];
    try {
      await this.cloudDataSource.transaction(async (em) => {
        for (let i = 0; i < inputs.length; i++) {
          try {
            // Savepoint per student, so the rest can still be checked after a failure
            ids.push(
              await em.transaction((sp) =>
                this.createStudent(sp, inputs[i], authUser),
              ),
            );
          } catch (err) {
            fail(i, err.message);
          }
        }
        // All or nothing: one failure rolls back the whole list
        if (failures.length) throw new BadRequestException('Students failed');
      });
    } catch (err) {
      if (!failures.length) throw err;
      return failed();
    }

    const success = await this.portal.listUsers(
      authUser.school_id,
      ['student'],
      ids,
    );
    return {
      success,
      failures: [],
      totalAttempted: inputs.length,
      successCount: success.length,
      failureCount: 0,
    };
  }

  private async createStudent(
    em: EntityManager,
    input: CreateStudentInput,
    authUser: AuthenticatedUser,
  ): Promise<string> {
    // Same email AND same name is the same student joining another batch/year
    const sameEmail = await em.find(User, {
      where: { email: input.email, school: { id: authUser.school_id } },
      relations: ['role'],
    });
    const existing = sameEmail.find(
      (u) =>
        u.role?.name === 'student' &&
        u.first_name?.toLowerCase() === input.first_name?.toLowerCase() &&
        u.last_name?.toLowerCase() === input.last_name?.toLowerCase(),
    );
    const user =
      existing ?? (await this.insertUser(em, input, 'student', authUser));

    if (existing) {
      const enrolled = await em.findOne(UserBatchEnrollment, {
        where: {
          user_id: user.id,
          batch_id: input.batch_id,
          academic_year: input.academic_year,
        },
      });
      if (enrolled) {
        throw new BadRequestException(
          `User '${input.email}' is already enrolled in this batch for academic year '${input.academic_year}'.`,
        );
      }
    }
    await em.save(
      em.create(UserBatchEnrollment, {
        id: uuidv4(),
        universal_id: uuidv4(),
        user_id: user.id,
        batch_id: input.batch_id,
        school_id: authUser.school_id,
        academic_year: input.academic_year,
        status: 'active',
        enrolled_at: new Date(),
        sync_status: 'pending',
      }),
    );

    if (input.class_id) {
      try {
        await this.enroll(em, user, 'class', input.class_id, authUser);
      } catch (err) {
        if (!(err instanceof AlreadyEnrolledError)) throw err;
      }
    }
    // New students get what at least half of their batch already has
    const shared: ContentPath[] = await em.query(
      `WITH members AS (
         SELECT DISTINCT user_id FROM user_batch_enrollment
         WHERE batch_id = $1 AND academic_year = $2 AND status = 'active'
           AND deleted_at IS NULL AND user_id <> $3
       )
       SELECT e.class_id, e.subject_id, e.topic_id, e.sub_topic_id, e.deep_topic_id
       FROM user_class_enrollment e JOIN members m ON m.user_id = e.user_id
       WHERE e.is_current AND e.deleted_at IS NULL
         AND ($4::int IS NULL OR e.class_id = $4)
       GROUP BY 1, 2, 3, 4, 5
       HAVING COUNT(DISTINCT e.user_id) * 2 >= (SELECT COUNT(*) FROM members)`,
      [input.batch_id, input.academic_year, user.id, input.class_id ?? null],
    );
    await this.addPaths(em, user, authUser.school_id, shared);
    return user.id;
  }

  async updateUser(
    userId: string,
    dto: UpdateUserDto,
    authUser: AuthenticatedUser,
  ): Promise<boolean> {
    await this.portal.assertCloudMode(authUser.school_id);
    const user = await this.getSchoolUser(userId, authUser);

    if (dto.first_name) user.first_name = dto.first_name;
    if (dto.last_name) user.last_name = dto.last_name;
    if (dto.phone_number !== undefined) {
      user.phone_number = dto.phone_number?.trim() || null;
    }
    if (dto.email_id) user.email = dto.email_id;
    if (dto.password) user.password = await bcrypt.hash(dto.password, 10);
    if (dto.is_active !== undefined) user.is_active = dto.is_active;
    const roleName = dto.role?.toLowerCase();
    if (roleName && roleName !== user.role.name) {
      // A school admin must not be able to hand out admin/superadmin rights
      if (!['teacher', 'student'].includes(roleName)) {
        throw new ForbiddenException('Role can only be teacher or student');
      }
      user.role = await this.cloudDataSource
        .getRepository(Role)
        .findOneByOrFail({ name: roleName });
    }
    user.sync_status = 'pending';
    user.updated_at = new Date();
    await this.cloudDataSource.getRepository(User).save(user);
    return true;
  }

  async deleteUser(
    userId: string,
    authUser: AuthenticatedUser,
  ): Promise<boolean> {
    await this.portal.assertCloudMode(authUser.school_id);
    const user = await this.getSchoolUser(userId, authUser);
    await this.cloudDataSource.getRepository(User).delete({ id: user.id });
    return true;
  }

  /** Deletes teachers and students of the caller's school: all of them or none */
  async deleteUsers(
    userIds: string[],
    authUser: AuthenticatedUser,
  ): Promise<number> {
    await this.portal.assertCloudMode(authUser.school_id);
    const ids = [...new Set(userIds)];
    if (!ids.length) return 0;
    const repo = this.cloudDataSource.getRepository(User);
    const found = await repo.count({
      where: {
        id: In(ids),
        school: { id: authUser.school_id },
        role: { name: In(['teacher', 'student']) },
      },
    });
    if (found !== ids.length) {
      throw new NotFoundException('Some users were not found in your school');
    }
    await repo.delete({ id: In(ids) });
    return found;
  }

  /** A teacher or student of the caller's school */
  private async getSchoolUser(
    userId: string,
    authUser: AuthenticatedUser,
  ): Promise<User> {
    const user = await this.cloudDataSource.getRepository(User).findOne({
      where: { id: userId, school: { id: authUser.school_id } },
      relations: ['role'],
    });
    if (!user || !['teacher', 'student'].includes(user.role?.name)) {
      throw new NotFoundException('User not found in your school');
    }
    return user;
  }

  private async insertUser(
    em: EntityManager,
    input: {
      email: string;
      first_name: string;
      last_name: string;
      phone_number?: string;
      password: string;
    },
    roleName: 'teacher' | 'student',
    authUser: AuthenticatedUser,
  ): Promise<User> {
    // Locked: two people adding users at once must not get the same login ID
    const school = await em.findOne(School, {
      where: { id: authUser.school_id },
      lock: { mode: 'pessimistic_write' },
    });
    if (!school) throw new NotFoundException('School not found');
    const role = await em.findOneByOrFail(Role, { name: roleName });
    const schoolCode = await this.portal.ensureSchoolCode(school, em);

    return em.save(
      em.create(User, {
        email: input.email,
        first_name: input.first_name,
        last_name: input.last_name,
        phone_number: input.phone_number?.trim() || null,
        password: await bcrypt.hash(input.password, 10),
        school,
        role,
        universal_id: uuidv4(),
        login_id: await generateNextLoginId(
          em,
          school.id,
          schoolCode,
          roleName,
        ),
        sync_status: 'pending',
      }),
    );
  }

  // ─── Assigning curriculum ──────────────────────────────────────────────────

  async assignToUser(
    level: ContentLevel,
    userId: string,
    contentId: number,
    authUser: AuthenticatedUser,
  ): Promise<boolean> {
    await this.portal.assertCloudMode(authUser.school_id);
    const user = await this.getSchoolUser(userId, authUser);
    await this.enroll(
      this.cloudDataSource.manager,
      user,
      level,
      contentId,
      authUser,
    );
    return true;
  }

  async assignToBatch(
    level: ContentLevel,
    batchId: string,
    contentId: number,
    academicYear: string,
    authUser: AuthenticatedUser,
    withContents = false,
  ): Promise<boolean> {
    await this.portal.assertCloudMode(authUser.school_id);
    await this.getBatch(batchId, authUser);
    const students = await this.getActiveStudents(batchId, academicYear);
    if (!students.length) return true;

    await this.cloudDataSource.transaction(async (em) => {
      if (withContents) {
        await this.enrollWithContents(em, students, level, contentId, authUser);
        return;
      }
      let assigned = 0;
      let firstError: Error | undefined;
      for (const student of students) {
        try {
          await this.enroll(em, student, level, contentId, authUser);
          assigned++;
        } catch (err) {
          if (err instanceof AlreadyEnrolledError) assigned++;
          else if (err instanceof BadRequestException) firstError ??= err;
          else throw err;
        }
      }
      if (!assigned && firstError) throw firstError;
    });
    return true;
  }

  /** Assigns a topic with all its sub-topics and deep topics to a student */
  async assignTopicWithContents(
    userId: string,
    topicId: number,
    authUser: AuthenticatedUser,
  ): Promise<boolean> {
    await this.portal.assertCloudMode(authUser.school_id);
    const user = await this.getSchoolUser(userId, authUser);
    await this.cloudDataSource.transaction(async (em) => {
      await this.enroll(em, user, 'topic', topicId, authUser);
      await this.enrollWithContents(em, [user], 'topic', topicId, authUser);
    });
    return true;
  }

  async assignSubjectsToTeacher(
    userId: string,
    subjectIds: number[],
    authUser: AuthenticatedUser,
  ): Promise<boolean> {
    await this.portal.assertCloudMode(authUser.school_id);
    const teacher = await this.getSchoolTeacher(userId, authUser);
    await this.cloudDataSource.transaction(async (em) => {
      for (const id of subjectIds) {
        await this.enrollWithContents(em, [teacher], 'subject', id, authUser);
      }
    });
    return true;
  }

  /** Makes a teacher's classes and subjects exactly the given ones */
  async assignTeacherCurriculum(
    userId: string,
    classIds: number[],
    subjectIds: number[],
    authUser: AuthenticatedUser,
  ): Promise<boolean> {
    await this.portal.assertCloudMode(authUser.school_id);
    const teacher = await this.getSchoolTeacher(userId, authUser);
    await this.cloudDataSource.transaction(async (em) => {
      const current = await em.find(UserClassEnrollment, {
        where: { user_id: userId, is_current: true },
      });
      const isKept = (e: UserClassEnrollment) =>
        classIds.includes(e.class_id) &&
        (!e.subject_id || subjectIds.includes(e.subject_id));
      await this.endEnrollments(
        em,
        current.filter((e) => !isKept(e)),
      );

      const kept = current.filter(isKept);
      for (const id of classIds) {
        if (!kept.some((e) => e.class_id === id)) {
          await this.enroll(em, teacher, 'class', id, authUser);
        }
      }
      for (const id of subjectIds) {
        if (!kept.some((e) => e.subject_id === id)) {
          await this.enrollWithContents(em, [teacher], 'subject', id, authUser);
        }
      }
    });
    return true;
  }

  /** Makes a student's classes and subjects exactly the given ones (results stay) */
  async assignStudentCurriculum(
    userId: string,
    classIds: number[],
    subjectIds: number[],
    authUser: AuthenticatedUser,
  ): Promise<boolean> {
    await this.portal.assertCloudMode(authUser.school_id);
    const student = await this.getSchoolUser(userId, authUser);
    if (student.role.name !== 'student') {
      throw new BadRequestException('User must be a student');
    }
    for (const id of subjectIds) {
      const path = await this.resolvePath('subject', id, authUser.school_id);
      if (!classIds.includes(path.class_id)) {
        throw new BadRequestException('Each subject must belong to one of the chosen classes.');
      }
    }
    await this.cloudDataSource.transaction(async (em) => {
      const current = await em.find(UserClassEnrollment, {
        where: { user_id: userId, is_current: true },
      });
      const isKept = (e: UserClassEnrollment) =>
        classIds.includes(e.class_id) &&
        (!e.subject_id || subjectIds.includes(e.subject_id));
      await this.endEnrollments(em, current.filter((e) => !isKept(e)));
      const kept = current.filter(isKept);
      for (const id of classIds) {
        if (!kept.some((e) => e.class_id === id && !e.subject_id)) {
          await this.enroll(em, student, 'class', id, authUser);
        }
      }
      for (const id of subjectIds) {
        if (!kept.some((e) => e.subject_id === id)) {
          await this.enrollWithContents(em, [student], 'subject', id, authUser);
        }
      }
    });
    return true;
  }

  private async getSchoolTeacher(
    userId: string,
    authUser: AuthenticatedUser,
  ): Promise<User> {
    const user = await this.getSchoolUser(userId, authUser);
    if (user.role.name !== 'teacher') {
      throw new BadRequestException('User must be a teacher');
    }
    return user;
  }

  async unassignFromUser(
    level: ContentLevel,
    userId: string,
    contentId: number,
    authUser: AuthenticatedUser,
  ): Promise<boolean> {
    await this.portal.assertCloudMode(authUser.school_id);
    const user = await this.getSchoolUser(userId, authUser);
    await this.unassign(level, [user.id], contentId, authUser);
    return true;
  }

  /** Returns the ids of the batch's students */
  async unassignFromBatch(
    level: ContentLevel,
    batchId: string,
    contentId: number,
    academicYear: string,
    authUser: AuthenticatedUser,
  ): Promise<string[]> {
    await this.portal.assertCloudMode(authUser.school_id);
    await this.getBatch(batchId, authUser);
    const students = await this.getActiveStudents(batchId, academicYear);
    const ids = students.map((s) => s.id);
    if (ids.length) await this.unassign(level, ids, contentId, authUser);
    return ids;
  }

  private async unassign(
    level: ContentLevel,
    userIds: string[],
    contentId: number,
    authUser: AuthenticatedUser,
  ): Promise<void> {
    const em = this.cloudDataSource.manager;
    // Deeper rows carry the same id, so their contents are removed as well
    const rows = await em.find(UserClassEnrollment, {
      where: {
        user_id: In(userIds),
        school_id: authUser.school_id,
        is_current: true,
        [COLUMN[level]]: contentId,
      },
    });
    await this.endEnrollments(em, rows);
  }

  private async endEnrollments(
    em: EntityManager,
    rows: UserClassEnrollment[],
  ): Promise<void> {
    if (!rows.length) return;
    await em.update(
      UserClassEnrollment,
      { id: In(rows.map((r) => r.id)) },
      {
        is_current: false,
        end_date: new Date(),
        sync_status: 'pending',
        updated_at: new Date(),
      },
    );
  }

  private async enroll(
    em: EntityManager,
    user: User,
    level: ContentLevel,
    contentId: number,
    authUser: AuthenticatedUser,
  ): Promise<void> {
    const path = await this.resolvePath(level, contentId, authUser.school_id);
    const current = await em.find(UserClassEnrollment, {
      where: { user_id: user.id, is_current: true, class_id: path.class_id },
    });
    const has = (l: ContentLevel) =>
      current.some((e) => e[COLUMN[l]] === path[COLUMN[l]]);

    if (has(level)) {
      throw new AlreadyEnrolledError(`Already enrolled in this ${level}`);
    }
    const parent = LEVELS[LEVELS.indexOf(level) - 1];
    if (parent && !has(parent)) {
      throw new BadRequestException(
        `User must be enrolled in the ${parent} first`,
      );
    }
    await this.addPaths(em, user, authUser.school_id, [path]);
  }

  /** Assigns a subject or topic together with everything below it */
  private async enrollWithContents(
    em: EntityManager,
    users: User[],
    level: ContentLevel,
    contentId: number,
    authUser: AuthenticatedUser,
  ): Promise<void> {
    const top = await this.resolvePath(level, contentId, authUser.school_id);
    const rows: ContentPath[] = await em.query(
      `SELECT s.class_id, s.subject_id, t.topic_id,
              st.sub_topic_id, dt.deep_topic_id
       FROM subjects s
       JOIN topics t ON t.subject_id = s.subject_id
       LEFT JOIN sub_topics st ON st.topic_id = t.topic_id
       LEFT JOIN deep_topics dt ON dt.sub_topic_id = st.sub_topic_id
       WHERE s.subject_id = $1 AND ($2::int IS NULL OR t.topic_id = $2)`,
      [top.subject_id, top.topic_id],
    );
    const paths: ContentPath[] = [top];
    for (const row of rows) {
      paths.push({ ...row, sub_topic_id: null, deep_topic_id: null });
      if (row.sub_topic_id) paths.push({ ...row, deep_topic_id: null });
      if (row.deep_topic_id) paths.push(row);
    }
    for (const user of users) {
      await this.addPaths(em, user, authUser.school_id, paths);
    }
  }

  /** Inserts the enrollments the user does not have yet */
  private async addPaths(
    em: EntityManager,
    user: User,
    schoolId: string,
    paths: ContentPath[],
  ): Promise<void> {
    if (!paths.length) return;
    const key = (p: Partial<ContentPath>) =>
      LEVELS.map((l) => p[COLUMN[l]] ?? '').join('/');
    const current = await em.find(UserClassEnrollment, {
      where: { user_id: user.id, is_current: true },
    });
    const have = new Set(current.map(key));
    const rows = [];
    for (const path of paths) {
      if (have.has(key(path))) continue;
      have.add(key(path));
      rows.push({
        id: uuidv4(),
        universal_id: user.universal_id,
        user_id: user.id,
        school_id: schoolId,
        class_id: path.class_id,
        subject_id: path.subject_id,
        topic_id: path.topic_id,
        sub_topic_id: path.sub_topic_id,
        deep_topic_id: path.deep_topic_id,
        is_current: true,
        sync_status: 'pending',
      });
    }
    for (let i = 0; i < rows.length; i += 500) {
      await em.insert(UserClassEnrollment, rows.slice(i, i + 500));
    }
  }

  /** Full position of a class/subject/topic..., if allocated to the school */
  private async resolvePath(
    level: ContentLevel,
    contentId: number,
    schoolId: string,
  ): Promise<ContentPath> {
    const depth = LEVELS.indexOf(level);
    const [row] =
      level === 'class'
        ? await this.cloudDataSource.query(
            `SELECT class_id FROM school_class_allocations
             WHERE school_id = $1 AND class_id = $2 AND is_active`,
            [schoolId, contentId],
          )
        : await this.cloudDataSource.query(
            `SELECT s.class_id, s.subject_id
               ${depth >= 2 ? ', t.topic_id' : ''}
               ${depth >= 3 ? ', st.sub_topic_id' : ''}
               ${depth >= 4 ? ', dt.deep_topic_id' : ''}
             FROM subjects s
             JOIN school_subject_allocations a
               ON a.subject_id = s.subject_id AND a.school_id = $1 AND a.is_active
             ${depth >= 2 ? 'JOIN topics t ON t.subject_id = s.subject_id' : ''}
             ${depth >= 3 ? 'JOIN sub_topics st ON st.topic_id = t.topic_id' : ''}
             ${depth >= 4 ? 'JOIN deep_topics dt ON dt.sub_topic_id = st.sub_topic_id' : ''}
             WHERE ${['', 's', 't', 'st', 'dt'][depth]}.${COLUMN[level]} = $2`,
            [schoolId, contentId],
          );
    if (!row) {
      throw new BadRequestException(
        `This ${level} is not assigned to your school`,
      );
    }
    return {
      subject_id: null,
      topic_id: null,
      sub_topic_id: null,
      deep_topic_id: null,
      ...row,
    };
  }

  // ─── Enrollment lists ──────────────────────────────────────────────────────

  async getUserEnrollments(
    userId: string,
    authUser: AuthenticatedUser,
  ): Promise<UserClassEnrollment[]> {
    if (authUser.role !== 'admin' && authUser.id !== userId) {
      throw new ForbiddenException('Access denied to view enrollments');
    }
    return this.cloudDataSource.getRepository(UserClassEnrollment).find({
      where: { user_id: userId, school_id: authUser.school_id },
      order: { created_at: 'DESC' },
    });
  }

  async getEnrolledUsers(
    level: ContentLevel,
    contentId: number,
    authUser: AuthenticatedUser,
  ): Promise<User[]> {
    const rows = await this.cloudDataSource
      .getRepository(UserClassEnrollment)
      .find({
        select: ['id', 'user_id'],
        where: {
          school_id: authUser.school_id,
          is_current: true,
          [COLUMN[level]]: contentId,
        },
      });
    return this.cloudDataSource.getRepository(User).find({
      where: { id: In([...new Set(rows.map((r) => r.user_id))]) },
      relations: ['role', 'school'],
      order: { first_name: 'ASC' },
    });
  }

  // ─── Batches ───────────────────────────────────────────────────────────────

  async getBatch(id: string, authUser: AuthenticatedUser): Promise<Batch> {
    const batch = await this.cloudDataSource.getRepository(Batch).findOne({
      where: { id, school_id: authUser.school_id },
      relations: ['school'],
    });
    if (!batch) throw new NotFoundException('Batch not found');
    return batch;
  }

  /** Same as the local promoteBatch: next year's batch and class */
  async promoteBatch(
    input: PromoteBatchInput,
    authUser: AuthenticatedUser,
  ): Promise<PromoteBatchResult> {
    await this.portal.assertCloudMode(authUser.school_id);
    let newName: string | undefined;
    try {
      newName = checkPromoteInput(input);
    } catch (err) {
      throw new BadRequestException(err.message);
    }
    const from = await this.getBatch(input.from_batch_id, authUser);
    const classPath = input.class_id
      ? await this.resolvePath('class', input.class_id, authUser.school_id)
      : null;
    const all = await this.getActiveStudents(from.id, input.from_academic_year);
    let students: User[];
    try {
      students = pickSelected(all, (s) => s.id, input.user_ids);
    } catch (err) {
      throw new BadRequestException(err.message);
    }
    if (!students.length) {
      throw new BadRequestException(
        `No active students in '${from.name}' for ${input.from_academic_year}.`,
      );
    }
    const userIds = students.map((s) => s.id);

    return this.cloudDataSource.transaction(async (em) => {
      let to: Batch | null;
      if (newName) {
        if (await em.findOne(Batch, { where: { name: newName, school_id: authUser.school_id } })) {
          throw new BadRequestException(
            `Batch with name '${newName}' already exists. Choose it from the list instead.`,
          );
        }
        to = em.create(Batch, {
          id: uuidv4(),
          universal_id: uuidv4(),
          name: newName,
          school_id: authUser.school_id,
          sync_status: 'pending',
        });
        await em.save(to);
      } else {
        to = await em.findOne(Batch, {
          where: { id: input.to_batch_id, school_id: authUser.school_id },
        });
        if (!to) throw new NotFoundException('New batch not found.');
      }

      // What the students already in the target batch and year study
      const shared: PromoteContentPath[] = newName
        ? []
        : await em.query(BATCH_CONTENT_SQL, [to.id, input.to_academic_year, userIds]);
      const paths: ContentPath[] = shared.map((p) => ({ ...p }));
      if (classPath && !paths.some((p) => p.class_id === classPath.class_id)) {
        paths.unshift(classPath);
      }
      if (!paths.length) {
        throw new BadRequestException(noClassMessage(newName, to.name, input.to_academic_year));
      }

      const already = new Set(
        (
          await em.find(UserBatchEnrollment, {
            where: { batch_id: to.id, user_id: In(userIds), status: 'active' },
          })
        ).map((e) => e.user_id),
      );
      const now = new Date();
      await em.update(
        UserBatchEnrollment,
        {
          batch_id: from.id,
          academic_year: input.from_academic_year,
          status: 'active',
          user_id: In(userIds),
        },
        { status: 'completed', completed_at: now, sync_status: 'pending', updated_at: now },
      );
      const rows = students
        .filter((s) => !already.has(s.id))
        .map((s) => ({
          id: uuidv4(),
          universal_id: uuidv4(),
          user_id: s.id,
          batch_id: to.id,
          school_id: authUser.school_id,
          academic_year: input.to_academic_year,
          enrolled_at: now,
          status: 'active',
          sync_status: 'pending',
        }));
      if (rows.length) await em.insert(UserBatchEnrollment, rows);

      // Classes: end the old ones (results stay), keep the new year's ones
      if (input.end_old_classes) {
        const keep = [...new Set(paths.map((p) => p.class_id))];
        await em.update(
          UserClassEnrollment,
          {
            user_id: In(userIds),
            is_current: true,
            ...(keep.length ? { class_id: Not(In(keep)) } : {}),
          },
          { is_current: false, end_date: now, sync_status: 'pending', updated_at: now },
        );
      }
      for (const s of students) {
        await this.addPaths(em, s, authUser.school_id, paths);
      }
      return {
        batch_id: to.id,
        batch_name: to.name,
        moved: rows.length,
        already_there: already.size,
        content_copied: shared.length,
        left_behind: all.length - students.length,
      };
    });
  }

  private async getActiveStudents(
    batchId: string,
    academicYear: string,
  ): Promise<User[]> {
    return this.cloudDataSource
      .getRepository(User)
      .createQueryBuilder('user')
      .innerJoinAndSelect('user.role', 'role', `role.name = 'student'`)
      .innerJoin(
        'user.batchEnrollments',
        'be',
        `be.batch_id = :batchId AND be.academic_year = :academicYear AND be.status = 'active'`,
        { batchId, academicYear },
      )
      .where('user.deleted_at IS NULL')
      .getMany();
  }

  async getBatchUsers(
    batchId: string,
    academicYears: string[] | undefined,
    authUser: AuthenticatedUser,
  ): Promise<BatchUserType[]> {
    const batch = await this.getBatch(batchId, authUser);
    const enrollments = await this.cloudDataSource
      .getRepository(UserBatchEnrollment)
      .find({
        where: {
          batch_id: batchId,
          ...(academicYears?.length
            ? { academic_year: In(academicYears) }
            : {}),
        },
        relations: ['user', 'user.role'],
        order: { created_at: 'DESC' },
      });
    return enrollments.map((e) => ({
      userId: e.user?.id || '',
      email: e.user?.email || '',
      loginId: e.user?.login_id || null,
      role: e.user?.role?.name || null,
      firstName: e.user?.first_name || '',
      lastName: e.user?.last_name || '',
      enrollmentId: e.id,
      academicYear: e.academic_year,
      enrolledAt: e.enrolled_at,
      completedAt: e.completed_at,
      status: e.status,
      syncStatus: e.sync_status,
      batchId: batch.id,
      batchName: batch.name,
    }));
  }

  /** Batches where at least half of the active students have this content */
  async getBatchesEnrolledFor(
    level: ContentLevel,
    contentId: number,
    academicYears: string[] | undefined,
    authUser: AuthenticatedUser,
  ): Promise<BatchInfoType[]> {
    return this.cloudDataSource.query(
      `SELECT b.id AS "batchId", b.name AS "batchName", be.academic_year AS "academicYear"
       FROM user_batch_enrollment be
       JOIN batches b ON b.id = be.batch_id AND b.deleted_at IS NULL
       LEFT JOIN (
         SELECT DISTINCT user_id FROM user_class_enrollment
         WHERE ${COLUMN[level]} = $2 AND is_current AND deleted_at IS NULL
       ) e ON e.user_id = be.user_id
       WHERE be.school_id = $1 AND be.status = 'active' AND be.deleted_at IS NULL
         AND ($3::text[] IS NULL OR be.academic_year = ANY($3))
       GROUP BY b.id, b.name, be.academic_year
       HAVING COUNT(DISTINCT e.user_id) > 0
          AND COUNT(DISTINCT e.user_id) * 2 >= COUNT(DISTINCT be.user_id)`,
      [
        authUser.school_id,
        contentId,
        academicYears?.length ? academicYears : null,
      ],
    );
  }

  // ─── Analytics ─────────────────────────────────────────────────────────────

  async getStudents(
    filters: LocalStudentFiltersInput,
    authUser: AuthenticatedUser,
  ): Promise<LocalPaginatedStudentsResponse> {
    const page = filters.page ?? 1;
    const limit = Math.min(filters.limit ?? 20, 100);
    const { batchIds, academicYears } = filters;

    const query = this.studentQuery(authUser);
    if (batchIds?.length || academicYears?.length) {
      // A subquery, so each student still shows all of their batches
      const filter = query
        .subQuery()
        .select('f.user_id')
        .from(UserBatchEnrollment, 'f')
        .where('f.school_id = :schoolId');
      if (batchIds?.length) filter.andWhere('f.batch_id IN (:...batchIds)');
      if (academicYears?.length) {
        filter.andWhere('f.academic_year IN (:...academicYears)');
      }
      query.andWhere(`user.id IN ${filter.getQuery()}`, {
        batchIds,
        academicYears,
      });
    }
    if (filters.searchTerm?.trim()) {
      query.andWhere(
        '(user.first_name ILIKE :search OR user.last_name ILIKE :search OR user.email ILIKE :search)',
        { search: `%${filters.searchTerm.trim()}%` },
      );
    }

    const [students, total] = await query
      .orderBy('user.first_name', 'ASC')
      .addOrderBy('user.last_name', 'ASC')
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    return {
      data: await this.toStudentDtos(students),
      meta: {
        page,
        limit,
        total_pages: Math.ceil(total / limit),
        total_count: total,
      },
    };
  }

  async getStudent(
    userId: string,
    authUser: AuthenticatedUser,
  ): Promise<LocalStudentResponseDto> {
    const student = await this.studentQuery(authUser)
      .andWhere('user.id = :userId', { userId })
      .getOne();
    if (!student) {
      throw new NotFoundException('Student not found or access denied');
    }
    return (await this.toStudentDtos([student]))[0];
  }

  private studentQuery(authUser: AuthenticatedUser) {
    return this.cloudDataSource
      .getRepository(User)
      .createQueryBuilder('user')
      .innerJoin('user.role', 'role')
      .leftJoinAndSelect('user.school', 'school')
      .leftJoinAndSelect('user.batchEnrollments', 'be')
      .leftJoinAndSelect('be.batch', 'batch')
      .where(`role.name = 'student'`)
      .andWhere('user.school_id = :schoolId', { schoolId: authUser.school_id })
      .andWhere('user.deleted_at IS NULL');
  }

  private async toStudentDtos(
    students: User[],
  ): Promise<LocalStudentResponseDto[]> {
    const deepTopics: Array<{
      user_id: string;
      deep_topic_id: number;
      deep_topic_name: string;
    }> = students.length
      ? await this.cloudDataSource.query(
          `SELECT DISTINCT e.user_id, dt.deep_topic_id, dt.name AS deep_topic_name
           FROM user_class_enrollment e JOIN deep_topics dt ON dt.deep_topic_id = e.deep_topic_id
           WHERE e.user_id = ANY($1) AND e.is_current AND e.deleted_at IS NULL
           ORDER BY dt.deep_topic_id`,
          [students.map((s) => s.id)],
        )
      : [];
    return students.map((s) => ({
      id: s.id,
      universal_id: s.universal_id,
      first_name: s.first_name,
      last_name: s.last_name,
      email: s.email,
      school_name: s.school?.name,
      batch_enrollments: (s.batchEnrollments ?? []).map((e) => ({
        batch_id: e.batch?.id,
        batch_name: e.batch?.name,
        academic_year: e.academic_year,
      })),
      enrolled_deep_topics: deepTopics.filter((d) => d.user_id === s.id),
    }));
  }

  async getStudentAnalysis(
    userId: string,
    authUser: AuthenticatedUser,
  ): Promise<LocalStudentAnalyticsResponse> {
    if (authUser.role === 'student' && authUser.id !== userId) {
      throw new ForbiddenException(
        'Access denied - students can only view their own analytics',
      );
    }
    const student = await this.studentQuery(authUser)
      .andWhere('user.id = :userId', { userId })
      .getOne();
    if (!student) {
      throw new NotFoundException('Student not found or access denied');
    }
    const summaries = await this.cloudDataSource
      .getRepository(UserDeepTopicSummary)
      .find({
        where: { user_id: userId, school_id: authUser.school_id },
        order: { updated_at: 'DESC' },
      });
    return {
      user_id: student.id,
      universal_id: student.universal_id,
      first_name: student.first_name,
      last_name: student.last_name,
      email: student.email,
      school_name: student.school?.name,
      deep_topics_summary: summaries,
      total_deep_topics: summaries.length,
    };
  }
}
