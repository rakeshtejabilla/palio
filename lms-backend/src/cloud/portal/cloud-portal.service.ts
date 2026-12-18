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

@Injectable()
export class CloudPortalService {
  private readonly logger = new Logger(CloudPortalService.name);

  constructor(
    @InjectDataSource('cloud') private readonly cloudDataSource: DataSource,
  ) {}

  // ─── School type ───────────────────────────────────────────────────────────

  async isCloudOnly(schoolId: string): Promise<boolean> {
    const school = await this.cloudDataSource
      .getRepository(CloudSchool)
      .findOne({ where: { id: schoolId } });
    return !!school?.cloud_only;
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

  /** Allocated to the school and, for teachers/students, assigned to them */
  async visibleSubjectIds(user: any): Promise<number[]> {
    return (await this.getAllSubjects(user)).map((s) => s.id);
  }

  /** Subjects of every class this user is in (for the assign dialog) */
  async getSubjectsOfUserClasses(userId: string, user: any): Promise<any[]> {
    const enrollments = await this.cloudDataSource
      .getRepository(CloudUserClassEnrollment)
      .find({
        where: { user_id: userId, school_id: user.school_id, is_current: true },
      });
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
    const rows = await this.cloudDataSource
      .getRepository(CloudUserClassEnrollment)
      .find({
        where: {
          user_id: user.sub,
          school_id: user.school_id,
          is_current: true,
        },
      });
    const ids = new Set(rows.map((r) => r[column]));
    return (id) => ids.has(id);
  }

  async getAllClasses(user: any): Promise<CloudClass[]> {
    const allocRepo = this.cloudDataSource.getRepository(CloudSchoolClassAllocation);
    const classRepo = this.cloudDataSource.getRepository(CloudClass);
    const enrollRepo = this.cloudDataSource.getRepository(CloudUserClassEnrollment);

    if (!user.school_id) {
      return classRepo.find({ order: { id: 'ASC' } });
    }

    const allocations = await allocRepo.find({
      where: { school_id: user.school_id, is_active: true },
    });
    const allocatedClassIds = allocations.map((a) => a.class_id);
    if (!allocatedClassIds.length) return [];

    if (user.role === 'teacher' || user.role === 'student') {
      const enrollments = await enrollRepo.find({
        where: { user_id: user.sub, school_id: user.school_id, is_current: true },
      });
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
    const allocRepo = this.cloudDataSource.getRepository(CloudSchoolSubjectAllocation);
    const subjectRepo = this.cloudDataSource.getRepository(CloudSubject);
    const enrollRepo = this.cloudDataSource.getRepository(CloudUserClassEnrollment);

    let subjects: CloudSubject[];
    if (!user.school_id) {
      subjects = await subjectRepo.find({ relations: ['class'], order: { id: 'ASC' } });
    } else {
      const allocations = await allocRepo.find({
        where: { school_id: user.school_id, is_active: true },
      });
      const subjectIds = allocations.map((a) => a.subject_id);
      if (!subjectIds.length) return [];

      if (user.role === 'student' || user.role === 'teacher') {
        const enrollments = await enrollRepo.find({
          where: { user_id: user.sub, school_id: user.school_id, is_current: true },
        });
        const enrolledSubjectIds = [
          ...new Set(enrollments.map((e) => e.subject_id).filter(Boolean) as number[]),
        ];
        const allowed = subjectIds.filter((id) => enrolledSubjectIds.includes(id));
        if (!allowed.length) return [];
        subjects = await subjectRepo.find({
          where: { id: In(allowed) },
          relations: ['class'],
          order: { id: 'ASC' },
        });
      } else {
        subjects = await subjectRepo.find({
          where: { id: In(subjectIds) },
          relations: ['class'],
          order: { id: 'ASC' },
        });
      }
    }

    return subjects.map((s) => ({
      ...s,
      class_name: s.class?.name || null,
    }));
  }

  async getAllTopicsBySubjectId(subjectId: number, user: any): Promise<CloudTopic[]> {
    const subjectIds = await this.visibleSubjectIds(user);
    const rows = await this.cloudDataSource.getRepository(CloudTopic).find({
      where: { subject_id: subjectId, subject: { id: In(subjectIds) } },
      order: { id: 'ASC' },
    });
    const assigned = await this.isAssigned(user, 'topic_id');
    return rows.filter((row) => assigned(row.id));
  }

  async getAllSubTopicsByTopicId(topicId: number, user: any): Promise<CloudSubTopic[]> {
    const subjectIds = await this.visibleSubjectIds(user);
    const rows = await this.cloudDataSource.getRepository(CloudSubTopic).find({
      where: { topic_id: topicId, topic: { subject_id: In(subjectIds) } },
      order: { id: 'ASC' },
    });
    const assigned = await this.isAssigned(user, 'sub_topic_id');
    return rows.filter((row) => assigned(row.id));
  }

  async getAllDeepTopicsBySubTopicId(subTopicId: number, user: any): Promise<CloudDeepTopic[]> {
    const subjectIds = await this.visibleSubjectIds(user);
    const rows = await this.cloudDataSource.getRepository(CloudDeepTopic).find({
      where: { sub_topic_id: subTopicId, subTopic: { topic: { subject_id: In(subjectIds) } } },
      order: { id: 'ASC' },
    });
    const assigned = await this.isAssigned(user, 'deep_topic_id');
    return rows.filter((row) => assigned(row.id));
  }

  async getPracticeQuestions(deepTopicId: number, user: any): Promise<CloudPracticeQuestion[]> {
    const deepTopics = await this.getAllDeepTopics(user);
    const assigned = await this.isAssigned(user, 'deep_topic_id');
    if (!deepTopics.some((d) => d.id === deepTopicId) || !assigned(deepTopicId)) {
      return [];
    }
    return this.cloudDataSource
      .getRepository(CloudPracticeQuestion)
      .find({ where: { deep_topic_id: deepTopicId }, order: { id: 'ASC' } });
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
      const pq = item.practice_question_id
        ? await pqRepo.findOne({ where: { id: item.practice_question_id } })
        : null;
      const dt = item.deep_topic_id
        ? await dtRepo.findOne({ where: { id: item.deep_topic_id } })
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
      await statsRepo.save(stat);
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
