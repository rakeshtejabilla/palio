import {
  Injectable,
  Logger,
  BadRequestException,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource, EntityManager, In, IsNull, Not } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import { CloudClass } from '../../database/entities/cloud/class.entity';
import { CloudSubject } from '../../database/entities/cloud/subject.entity';
import { CloudTopic } from '../../database/entities/cloud/topic.entity';
import { CloudSubTopic } from '../../database/entities/cloud/sub-topic.entity';
import { CloudDeepTopic } from '../../database/entities/cloud/deep-topic.entity';
import { CloudPracticeQuestion } from '../../database/entities/cloud/practice-question.entity';
import { CloudSchoolClassAllocation } from '../../database/entities/cloud/school-class-allocation.entity';
import { CloudSchoolSubjectAllocation } from '../../database/entities/cloud/school-subject-allocation.entity';
import { Batch as CloudBatch } from '../../database/entities/cloud/batch.entity';
import { User as CloudUser } from '../../database/entities/cloud/user.entity';
import { School as CloudSchool } from '../../database/entities/cloud/school.entity';
import { UserBatchEnrollment as CloudUserBatchEnrollment } from '../../database/entities/cloud/user-batch-enrollment.entity';
import { UserClassEnrollment as CloudUserClassEnrollment } from '../../database/entities/cloud/user-class-enrollment.entity';
import { UserQuestionStats as CloudUserQuestionStats } from '../../database/entities/cloud/user-question-stats.entity';
import { UserDeepTopicSummary as CloudUserDeepTopicSummary } from '../../database/entities/cloud/user-deep-topic-summary.entity';
import { deletedBatchName } from '../../common/utils/deleted-batch.util';
import { generateUniqueSchoolCode } from '../../common/utils/login-id.util';
import {
  LEFT_EARLY,
  isAnswerCorrect,
  levelResponse,
  nextLevel,
  notLeftEarly,
} from '../../common/utils/quiz-level.util';
import { E_Verdict } from '../../local/user-question-stats/enums/verdict.enum';
import { SubmitAnswerInputData } from '../../local/user-question-stats/dto/submit-answer-input-data.input';
import { SubmitAnswersResponse } from '../../local/user-question-stats/dto/submit-answers-response.dto';
import { LocalUsersResponse } from '../../local/user/dto/local-users-response.dto';
import { cached } from '../cache/cloud-cache';

@Injectable()
export class CloudPortalService {
  private readonly logger = new Logger(CloudPortalService.name);

  constructor(
    @InjectDataSource('cloud') private readonly cloudDataSource: DataSource,
  ) {}

  // ─── School type ───────────────────────────────────────────────────────────

  async isCloudOnly(schoolId: string): Promise<boolean> {
    return cached(`school:cloud-only:${schoolId}`, 60, async () => {
      const school = await this.cloudDataSource
        .getRepository(CloudSchool)
        .findOne({ where: { id: schoolId } });
      return !!school?.cloud_only;
    }, { shared: true });
  }

  /**
   * In Local mode everything changes on the school's local server only: changes
   * on both sides would clash, e.g. give two people the same login ID.
   */
  async assertCloudMode(schoolId: string): Promise<void> {
    if (!(await this.isCloudOnly(schoolId))) {
      throw new ForbiddenException(
        'This school is in Local mode, so the cloud website is view only. Please use the local server of your school.',
      );
    }
  }

  // ─── Classes & Curriculum (school-isolated via allocations & enrollments) ──

  // Many students open the same lists all day: they come from a short cache
  // (see cloud-cache.ts), so a change shows within a minute.

  private allocatedSubjectIds(schoolId: string): Promise<number[]> {
    return cached(`alloc:subjects:${schoolId}`, 60, async () =>
      (
        await this.cloudDataSource
          .getRepository(CloudSchoolSubjectAllocation)
          .find({ where: { school_id: schoolId, is_active: true } })
      ).map((a) => a.subject_id),
    );
  }

  private allocatedClassIds(schoolId: string): Promise<number[]> {
    return cached(`alloc:classes:${schoolId}`, 60, async () =>
      (
        await this.cloudDataSource
          .getRepository(CloudSchoolClassAllocation)
          .find({ where: { school_id: schoolId, is_active: true } })
      ).map((a) => a.class_id),
    );
  }

  /** This user's current enrollment rows (classes, subjects and topics assigned) */
  private currentEnrollments(userId: string, schoolId: string): Promise<
    Array<Pick<CloudUserClassEnrollment, 'class_id' | 'subject_id' | 'topic_id' | 'sub_topic_id' | 'deep_topic_id'>>
  > {
    return cached(`enroll:${schoolId}:${userId}`, 60, async () =>
      (
        await this.cloudDataSource.getRepository(CloudUserClassEnrollment).find({
          where: { user_id: userId, school_id: schoolId, is_current: true },
          select: ['class_id', 'subject_id', 'topic_id', 'sub_topic_id', 'deep_topic_id'],
        })
      ).map((e) => ({
        class_id: e.class_id,
        subject_id: e.subject_id,
        topic_id: e.topic_id,
        sub_topic_id: e.sub_topic_id,
        deep_topic_id: e.deep_topic_id,
      })),
    );
  }

  /** Every subject with its class, in id order */
  private allSubjects(): Promise<any[]> {
    return cached('cur:subjects', 60, async () =>
      (
        await this.cloudDataSource
          .getRepository(CloudSubject)
          .find({ relations: ['class'], order: { id: 'ASC' } })
      ).map((s) => ({ ...s, class_name: s.class?.name || null })),
    );
  }

  /** deep topic id -> subject id, for every deep topic */
  private deepTopicSubjects(): Promise<Record<number, number>> {
    return cached('cur:deeptopic-subject', 60, async () => {
      const rows: Array<{ id: number; subject_id: number }> = await this.cloudDataSource.query(
        `SELECT dt.deep_topic_id AS id, t.subject_id
           FROM deep_topics dt
           JOIN sub_topics st ON st.sub_topic_id = dt.sub_topic_id
           JOIN topics t ON t.topic_id = st.topic_id
          WHERE dt.deleted_at IS NULL AND st.deleted_at IS NULL AND t.deleted_at IS NULL`,
      );
      return Object.fromEntries(rows.map((r) => [Number(r.id), Number(r.subject_id)]));
    });
  }

  /** Allocated to the school and, for teachers/students, assigned to them */
  async visibleSubjectIds(user: any): Promise<number[]> {
    return (await this.getAllSubjects(user)).map((s) => s.id);
  }

  /** Subjects of every class this user is in (for the assign dialog) */
  async getSubjectsOfUserClasses(userId: string, user: any): Promise<any[]> {
    const enrollments = await this.currentEnrollments(userId, user.school_id);
    const classIds = new Set(enrollments.map((e) => e.class_id));
    const subjects = await this.getAllSubjects({ ...user, role: 'admin' });
    return subjects.filter((s) => classIds.has(s.class_id));
  }

  async getAllTopics(user: any): Promise<CloudTopic[]> {
    return this.cloudDataSource.getRepository(CloudTopic).find({
      where: { subject_id: In(await this.visibleSubjectIds(user)) },
      order: { id: 'ASC' },
    });
  }

  async getAllSubTopics(user: any): Promise<CloudSubTopic[]> {
    return this.cloudDataSource.getRepository(CloudSubTopic).find({
      where: { topic: { subject_id: In(await this.visibleSubjectIds(user)) } },
      order: { id: 'ASC' },
    });
  }

  async getAllDeepTopics(user: any): Promise<CloudDeepTopic[]> {
    return this.cloudDataSource.getRepository(CloudDeepTopic).find({
      where: {
        subTopic: {
          topic: { subject_id: In(await this.visibleSubjectIds(user)) },
        },
      },
      order: { id: 'ASC' },
    });
  }

  /** Students only see the topics, sub-topics and deep topics assigned to them */
  private async isAssigned(
    user: any,
    column: 'topic_id' | 'sub_topic_id' | 'deep_topic_id',
  ): Promise<(id: number) => boolean> {
    if (user.role !== 'student') return () => true;
    const rows = await this.currentEnrollments(user.sub, user.school_id);
    const ids = new Set(rows.map((r) => r[column]));
    return (id) => ids.has(id);
  }

  async getAllClasses(user: any): Promise<CloudClass[]> {
    const classRepo = this.cloudDataSource.getRepository(CloudClass);

    if (!user.school_id) {
      return classRepo.find({ order: { id: 'ASC' } });
    }

    const allocatedClassIds = await this.allocatedClassIds(user.school_id);
    if (!allocatedClassIds.length) return [];

    if (user.role === 'teacher' || user.role === 'student') {
      const enrollments = await this.currentEnrollments(user.sub, user.school_id);
      const enrolledClassIds = [
        ...new Set(enrollments.map((e) => e.class_id).filter(Boolean) as number[]),
      ];
      const allowed = allocatedClassIds.filter((id) => enrolledClassIds.includes(id));
      if (!allowed.length) return [];
      return classRepo.find({ where: { id: In(allowed) }, order: { id: 'ASC' } });
    }

    return classRepo.find({
      where: { id: In(allocatedClassIds) },
      order: { id: 'ASC' },
    });
  }

  async getAllSubjects(user: any): Promise<any[]> {
    const all = await this.allSubjects();
    if (!user.school_id) return all.map((s) => ({ ...s }));

    const subjectIds = await this.allocatedSubjectIds(user.school_id);
    if (!subjectIds.length) return [];

    let allowed = new Set(subjectIds);
    if (user.role === 'student' || user.role === 'teacher') {
      const enrollments = await this.currentEnrollments(user.sub, user.school_id);
      const enrolled = new Set(enrollments.map((e) => e.subject_id).filter(Boolean));
      allowed = new Set(subjectIds.filter((id) => enrolled.has(id)));
      if (!allowed.size) return [];
    }
    return all.filter((s) => allowed.has(s.id)).map((s) => ({ ...s }));
  }

  async getAllTopicsBySubjectId(subjectId: number, user: any): Promise<CloudTopic[]> {
    const subjectIds = await this.visibleSubjectIds(user);
    if (!subjectIds.includes(subjectId)) return [];
    const rows = await cached(`cur:topics:${subjectId}`, 60, () =>
      this.cloudDataSource.getRepository(CloudTopic).find({
        where: { subject_id: subjectId },
        order: { id: 'ASC' },
      }),
    );
    const assigned = await this.isAssigned(user, 'topic_id');
    return rows.filter((row) => assigned(row.id));
  }

  async getAllSubTopicsByTopicId(topicId: number, user: any): Promise<CloudSubTopic[]> {
    const subjectIds = await this.visibleSubjectIds(user);
    const rows = await cached(`cur:subtopics:${topicId}`, 60, async () =>
      (
        await this.cloudDataSource.getRepository(CloudSubTopic).find({
          where: { topic_id: topicId },
          relations: ['topic'],
          order: { id: 'ASC' },
        })
      ).map(({ topic, ...st }) => ({ ...st, subject_id: topic?.subject_id })),
    );
    const assigned = await this.isAssigned(user, 'sub_topic_id');
    return rows
      .filter((row) => subjectIds.includes(row.subject_id) && assigned(row.id))
      .map(({ subject_id, ...st }) => st as CloudSubTopic);
  }

  async getAllDeepTopicsBySubTopicId(subTopicId: number, user: any): Promise<CloudDeepTopic[]> {
    const subjectIds = await this.visibleSubjectIds(user);
    const rows = await cached(`cur:deeptopics:${subTopicId}`, 60, () =>
      this.cloudDataSource.getRepository(CloudDeepTopic).find({
        where: { sub_topic_id: subTopicId },
        order: { id: 'ASC' },
      }),
    );
    const subjectOf = await this.deepTopicSubjects();
    const assigned = await this.isAssigned(user, 'deep_topic_id');
    return rows.filter((row) => subjectIds.includes(subjectOf[row.id]) && assigned(row.id));
  }

  async getPracticeQuestions(deepTopicId: number, user: any): Promise<CloudPracticeQuestion[]> {
    const subjectIds = await this.visibleSubjectIds(user);
    const subjectOf = await this.deepTopicSubjects();
    const assigned = await this.isAssigned(user, 'deep_topic_id');
    if (!subjectIds.includes(subjectOf[deepTopicId]) || !assigned(deepTopicId)) {
      return [];
    }
    return cached(`cur:questions:${deepTopicId}`, 60, () =>
      this.cloudDataSource
        .getRepository(CloudPracticeQuestion)
        .find({ where: { deep_topic_id: deepTopicId }, order: { id: 'ASC' } }),
    );
  }

  // ─── Quiz submission ───────────────────────────────

  async submitAnswers(
    verdict: E_Verdict,
    inputData: SubmitAnswerInputData[],
    user: any,
    leftEarly = false,
  ): Promise<SubmitAnswersResponse> {
    if (!Array.isArray(inputData) || !inputData.length) {
      throw new BadRequestException('No answers supplied');
    }
    await this.assertCloudMode(user.school_id);

    const statsRepo = this.cloudDataSource.getRepository(CloudUserQuestionStats);
    const pqRepo = this.cloudDataSource.getRepository(CloudPracticeQuestion);
    const dtRepo = this.cloudDataSource.getRepository(CloudDeepTopic);
    const batchEnrollRepo = this.cloudDataSource.getRepository(CloudUserBatchEnrollment);

    const activeBatchEnroll = await batchEnrollRepo.findOne({
      where: { user_id: user.sub, status: 'active' },
      order: { created_at: 'DESC' },
    });

    // Same level rules as the local server
    const last = await statsRepo.findOne({
      where: {
        user_id: user.sub,
        deep_topic_id: inputData[0].deep_topic_id,
        metadata: notLeftEarly(),
      },
      order: { answered_at: 'DESC' },
    });
    const level = leftEarly ? last?.blooms_id || 1 : nextLevel(verdict, last);

    for (const item of inputData) {
      // The question and deep topic come from the curriculum cache when they are
      // there (the student has just loaded them), else from the database
      const pq = item.practice_question_id
        ? ((await cached(`cur:questions:${item.deep_topic_id}`, 60, () =>
            pqRepo.find({ where: { deep_topic_id: item.deep_topic_id }, order: { id: 'ASC' } }),
          )).find((q) => q.id === item.practice_question_id) ??
          (await pqRepo.findOne({ where: { id: item.practice_question_id } })))
        : null;
      const dt = item.deep_topic_id
        ? await cached(`cur:deeptopic:${item.deep_topic_id}`, 60, () =>
            dtRepo.findOne({ where: { id: item.deep_topic_id } }),
          )
        : null;

      const stat = statsRepo.create({
        id: uuidv4(),
        universal_id: uuidv4(),
        user_id: user.sub,
        school_id: user.school_id,
        batch_id: activeBatchEnroll?.batch_id,
        blooms_id: level,
        deep_topic_id: item.deep_topic_id,
        practice_question_id: item.practice_question_id,
        verdict: String(verdict),
        metadata: leftEarly ? LEFT_EARLY : undefined,
        answered_at: new Date(),
        options: pq?.options,
        answer: pq?.answer,
        selected_answer: item.selected_answer,
        solution: pq?.solution,
        time_taken: item.time_taken,
        question: pq?.question,
        label1: pq?.label1,
        label2: pq?.label2,
        deep_topic_name: dt?.name,
        sync_status: 'pending',
      });

      if (leftEarly) {
        stat.verdict = isAnswerCorrect(stat)
          ? E_Verdict.PASSED
          : E_Verdict.FAILED;
      }
      // A new row with its id already set: insert it straight away (save() would
      // first look the id up, an extra database round trip per answer)
      await statsRepo.insert(stat);
    }

    // Analysis starts when an admin or teacher clicks Push
    return leftEarly
      ? { message: 'Saved', blooms_id: level, redirect: false }
      : levelResponse(verdict, level, last);
  }

  async getUserDeepTopicSummaries(user: any, targetUserId?: string) {
    const repo = this.cloudDataSource.getRepository(CloudUserDeepTopicSummary);
    const uid =
      (user.role === 'admin' || user.role === 'teacher') && targetUserId
        ? targetUserId
        : user.sub;
    return repo.find({
      where: { user_id: uid, school_id: user.school_id },
      order: { updated_at: 'DESC' },
    });
  }

  // ─── Batches, Users & Enrollments (multi-tenant per school_id) ────────────

  async getBatchesOfAllSchools(): Promise<CloudBatch[]> {
    return this.cloudDataSource
      .getRepository(CloudBatch)
      .find({ order: { name: 'ASC' } });
  }

  async getAllBatches(schoolId: string): Promise<CloudBatch[]> {
    return this.cloudDataSource
      .getRepository(CloudBatch)
      .find({ where: { school_id: schoolId }, order: { created_at: 'DESC' } });
  }

  async createBatch(name: string, schoolId: string): Promise<CloudBatch> {
    await this.assertCloudMode(schoolId);
    const batchRepo = this.cloudDataSource.getRepository(CloudBatch);
    const schoolRepo = this.cloudDataSource.getRepository(CloudSchool);
    const school = await schoolRepo.findOne({ where: { id: schoolId } });
    if (!school) throw new NotFoundException('School not found');

    const duplicate = await batchRepo.findOne({
      where: { name: name.trim(), school_id: schoolId },
    });
    if (duplicate) {
      throw new BadRequestException(
        `Batch with name '${name.trim()}' already exists in this school.`,
      );
    }

    const batch = batchRepo.create({
      id: uuidv4(),
      universal_id: uuidv4(),
      name: name.trim(),
      school_id: schoolId,
      school,
      sync_status: 'pending',
    });
    return batchRepo.save(batch);
  }

  async updateBatch(id: string, name: string, schoolId: string): Promise<CloudBatch> {
    await this.assertCloudMode(schoolId);
    const batchRepo = this.cloudDataSource.getRepository(CloudBatch);
    const batch = await batchRepo.findOne({ where: { id, school_id: schoolId } });
    if (!batch) throw new NotFoundException(`Batch ${id} not found`);
    if (name !== undefined && name !== null) {
      name = name.trim();
      if (!name) throw new BadRequestException('Batch name is required.');
      const duplicate = await batchRepo.findOne({
        where: { name, school_id: schoolId, id: Not(id) },
      });
      if (duplicate) {
        throw new BadRequestException(
          `Batch with name '${name}' already exists in this school.`,
        );
      }
      batch.name = name;
    }
    batch.sync_status = 'pending';
    batch.updated_at = new Date();
    return batchRepo.save(batch);
  }

  async deleteBatch(id: string, schoolId: string): Promise<boolean> {
    await this.assertCloudMode(schoolId);
    const batchRepo = this.cloudDataSource.getRepository(CloudBatch);
    const batch = await batchRepo.findOne({ where: { id, school_id: schoolId } });
    if (!batch) throw new NotFoundException('Batch not found');

    // Students keep their account and results, they only leave the batch
    const now = new Date();
    await this.cloudDataSource.transaction(async (em) => {
      await em.update(
        CloudUserBatchEnrollment,
        { batch_id: id, deleted_at: IsNull() },
        { deleted_at: now, updated_at: now },
      );
      await em.update(CloudBatch, id, {
        name: deletedBatchName(batch),
        deleted_at: now,
        updated_at: now,
        sync_status: 'pending',
      });
    });
    return true;
  }

  async getAllAcademicYears(batchIds: string[] | undefined, schoolId: string) {
    const enrollRepo = this.cloudDataSource.getRepository(
      CloudUserBatchEnrollment,
    );
    const qb = enrollRepo
      .createQueryBuilder('ube')
      .leftJoinAndSelect('ube.batch', 'batch')
      .where('ube.school_id = :schoolId', { schoolId })
      .andWhere('ube.deleted_at IS NULL')
      // Only years that still have active members
      .andWhere(`ube.status = 'active'`);

    if (batchIds && batchIds.length > 0) {
      qb.andWhere('ube.batch_id IN (:...batchIds)', { batchIds });
    }

    const rows = await qb.getMany();
    const seen = new Set<string>();
    const results: Array<{
      batch_id: string;
      academic_year: string;
      batch_name: string;
    }> = [];

    for (const r of rows) {
      const key = `${r.batch_id}_${r.academic_year}`;
      if (!seen.has(key)) {
        seen.add(key);
        results.push({
          batch_id: r.batch_id,
          academic_year: r.academic_year,
          batch_name: r.batch?.name || '',
        });
      }
    }
    return results;
  }

  async getBatchAcademicYears(batchId: string, schoolId: string): Promise<string[]> {
    const rows = await this.cloudDataSource
      .getRepository(CloudUserBatchEnrollment)
      .createQueryBuilder('ube')
      .select('DISTINCT ube.academic_year', 'academic_year')
      .where('ube.batch_id = :batchId', { batchId })
      .andWhere('ube.school_id = :schoolId', { schoolId })
      .andWhere('ube.deleted_at IS NULL')
      .andWhere(`ube.status = 'active'`)
      .getRawMany();

    return rows.map((r) => r.academic_year).filter(Boolean);
  }

  async getUsersByRole(schoolId: string, roleName: string): Promise<LocalUsersResponse[]> {
    return this.listUsers(schoolId, [roleName.toLowerCase()]);
  }

  async listUsers(
    schoolId: string,
    roleNames: string[],
    ids?: string[],
  ): Promise<LocalUsersResponse[]> {
    const query = this.cloudDataSource
      .getRepository(CloudUser)
      .createQueryBuilder('user')
      .leftJoinAndSelect('user.school', 'school')
      .leftJoinAndSelect('user.role', 'role')
      .leftJoinAndSelect('user.batchEnrollments', 'batchEnrollments')
      .leftJoinAndSelect('batchEnrollments.batch', 'batch')
      .where('user.school_id = :schoolId', { schoolId })
      .andWhere('LOWER(role.name) IN (:...roleNames)', { roleNames })
      .andWhere('user.deleted_at IS NULL')
      .orderBy('user.created_at', 'DESC');
    if (ids) query.andWhere('user.id = ANY(:ids)', { ids });
    const users = await query.getMany();

    return users.map((u) => ({
      id: u.id,
      universal_id: u.universal_id,
      login_id: u.login_id,
      school: u.school
        ? {
            id: u.school.id,
            name: u.school.name,
            sync_status: u.school.sync_status,
            created_at: u.school.created_at,
            updated_at: u.school.updated_at,
            deleted_at: u.school.deleted_at,
          }
        : undefined,
      batchEnrollments: u.batchEnrollments?.map((e) => ({
        id: e.id,
        academic_year: e.academic_year,
        enrolled_at: e.enrolled_at,
        completed_at: e.completed_at,
        status: e.status,
        sync_status: e.sync_status,
        created_at: e.created_at,
        updated_at: e.updated_at,
        deleted_at: e.deleted_at,
        batch: {
          id: e.batch.id,
          name: e.batch.name,
          created_at: e.batch.created_at,
          updated_at: e.batch.updated_at,
        },
      })),
      role: {
        id: u.role.id,
        name: u.role.name,
        sync_status: u.role.sync_status,
      },
      email: u.email,
      first_name: u.first_name,
      last_name: u.last_name,
      phone_number: u.phone_number,
      is_active: u.is_active,
      is_verified: u.is_verified,
      sync_status: u.sync_status,
      created_at: u.created_at,
      updated_at: u.updated_at,
      deleted_at: u.deleted_at,
    }));
  }

  async ensureSchoolCode(
    school: CloudSchool,
    em: EntityManager,
  ): Promise<string> {
    if (school.school_code) return school.school_code;
    const schoolRepo = em.getRepository(CloudSchool);
    const all = await schoolRepo.find({ select: ['school_code'] });
    const codes = all.map((s) => s.school_code).filter(Boolean) as string[];
    const code = generateUniqueSchoolCode(school.name, codes);
    await schoolRepo.update({ id: school.id }, { school_code: code });
    school.school_code = code;
    return code;
  }
}
