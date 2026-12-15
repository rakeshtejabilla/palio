import {
  Injectable,
  Logger,
  BadRequestException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource, In } from 'typeorm';
import * as bcrypt from 'bcrypt';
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
import { Role as CloudRole } from '../../database/entities/cloud/role.entity';
import { School as CloudSchool } from '../../database/entities/cloud/school.entity';
import { UserBatchEnrollment as CloudUserBatchEnrollment } from '../../database/entities/cloud/user-batch-enrollment.entity';
import { UserClassEnrollment as CloudUserClassEnrollment } from '../../database/entities/cloud/user-class-enrollment.entity';
import { UserQuestionStats as CloudUserQuestionStats } from '../../database/entities/cloud/user-question-stats.entity';
import { UserDeepTopicSummary as CloudUserDeepTopicSummary } from '../../database/entities/cloud/user-deep-topic-summary.entity';
import { LLMQueueTriggerService } from '../llm/llm-queue-trigger.service';
import {
  generateNextLoginId,
  generateUniqueSchoolCode,
} from '../../common/utils/login-id.util';
import { E_Verdict } from '../../local/user-question-stats/enums/verdict.enum';
import { SubmitAnswerInputData } from '../../local/user-question-stats/dto/submit-answer-input-data.input';
import { SubmitAnswersResponse } from '../../local/user-question-stats/dto/submit-answers-response.dto';
import { CreateStudentInput } from '../../local/user/dto/create-student.input';
import { CreateTeacherInput } from '../../local/user/dto/create-teacher.input';
import { LocalUsersResponse } from '../../local/user/dto/local-users-response.dto';
import { CreateStudentsResult } from '../../local/user/dto/create-students-result.dto';

@Injectable()
export class CloudPortalService {
  private readonly logger = new Logger(CloudPortalService.name);

  constructor(
    @InjectDataSource('cloud') private readonly cloudDataSource: DataSource,
    private readonly llmTrigger: LLMQueueTriggerService,
  ) {}

  // ─── Classes & Curriculum (school-isolated via allocations & enrollments) ──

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

  async getAllTopicsBySubjectId(subjectId: number): Promise<CloudTopic[]> {
    return this.cloudDataSource
      .getRepository(CloudTopic)
      .find({ where: { subject_id: subjectId }, order: { id: 'ASC' } });
  }

  async getAllSubTopicsByTopicId(topicId: number): Promise<CloudSubTopic[]> {
    return this.cloudDataSource
      .getRepository(CloudSubTopic)
      .find({ where: { topic_id: topicId }, order: { id: 'ASC' } });
  }

  async getAllDeepTopicsBySubTopicId(subTopicId: number): Promise<CloudDeepTopic[]> {
    return this.cloudDataSource
      .getRepository(CloudDeepTopic)
      .find({ where: { sub_topic_id: subTopicId }, order: { id: 'ASC' } });
  }

  async getPracticeQuestions(deepTopicId: number): Promise<CloudPracticeQuestion[]> {
    return this.cloudDataSource
      .getRepository(CloudPracticeQuestion)
      .find({ where: { deep_topic_id: deepTopicId }, order: { id: 'ASC' } });
  }

  // ─── Quiz submission & immediate LLM trigger ───────────────────────────────

  async submitAnswers(
    verdict: E_Verdict,
    inputData: SubmitAnswerInputData[],
    user: any,
  ): Promise<SubmitAnswersResponse> {
    if (!Array.isArray(inputData) || !inputData.length) {
      throw new BadRequestException('No answers supplied');
    }

    const statsRepo = this.cloudDataSource.getRepository(CloudUserQuestionStats);
    const pqRepo = this.cloudDataSource.getRepository(CloudPracticeQuestion);
    const dtRepo = this.cloudDataSource.getRepository(CloudDeepTopic);
    const batchEnrollRepo = this.cloudDataSource.getRepository(CloudUserBatchEnrollment);

    const activeBatchEnroll = await batchEnrollRepo.findOne({
      where: { user_id: user.sub, status: 'active' },
      order: { created_at: 'DESC' },
    });

    const savedIds: string[] = [];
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
        blooms_id: pq?.blooms_id ?? item.blooms_id,
        deep_topic_id: item.deep_topic_id,
        practice_question_id: item.practice_question_id,
        verdict: String(verdict),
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
        sync_status: 'synced',
      });

      const saved = await statsRepo.save(stat);
      savedIds.push(saved.id);
    }

    if (savedIds.length > 0 && user.school_id) {
      try {
        await this.llmTrigger.triggerAnalysisJobs({
          schoolId: user.school_id,
          pushedRecordIds: savedIds,
        });
      } catch (err) {
        this.logger.warn(`Cloud LLM trigger after submitAnswers: ${err.message}`);
      }
    }

    return {
      success: true,
      message: `Saved ${savedIds.length} answer(s) in Cloud.`,
    } as SubmitAnswersResponse;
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

  async getAllBatches(schoolId: string): Promise<CloudBatch[]> {
    return this.cloudDataSource
      .getRepository(CloudBatch)
      .find({ where: { school_id: schoolId }, order: { created_at: 'DESC' } });
  }

  async createBatch(name: string, schoolId: string): Promise<CloudBatch> {
    const batchRepo = this.cloudDataSource.getRepository(CloudBatch);
    const schoolRepo = this.cloudDataSource.getRepository(CloudSchool);
    const school = await schoolRepo.findOne({ where: { id: schoolId } });
    if (!school) throw new NotFoundException('School not found');

    const batch = batchRepo.create({
      id: uuidv4(),
      universal_id: uuidv4(),
      name: name.trim(),
      school_id: schoolId,
      school,
      sync_status: 'synced',
    });
    return batchRepo.save(batch);
  }

  async updateBatch(id: string, name: string, schoolId: string): Promise<CloudBatch> {
    const batchRepo = this.cloudDataSource.getRepository(CloudBatch);
    const batch = await batchRepo.findOne({ where: { id, school_id: schoolId } });
    if (!batch) throw new NotFoundException(`Batch ${id} not found`);
    if (name) batch.name = name.trim();
    batch.updated_at = new Date();
    return batchRepo.save(batch);
  }

  async deleteBatch(id: string, schoolId: string): Promise<boolean> {
    const batchRepo = this.cloudDataSource.getRepository(CloudBatch);
    const res = await batchRepo.delete({ id, school_id: schoolId });
    return (res.affected ?? 0) > 0;
  }

  async getAllAcademicYears(batchIds: string[] | undefined, schoolId: string) {
    const enrollRepo = this.cloudDataSource.getRepository(
      CloudUserBatchEnrollment,
    );
    const qb = enrollRepo
      .createQueryBuilder('ube')
      .leftJoinAndSelect('ube.batch', 'batch')
      .where('ube.school_id = :schoolId', { schoolId })
      .andWhere('ube.deleted_at IS NULL');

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
      .getRawMany();

    return rows.map((r) => r.academic_year).filter(Boolean);
  }

  async getUsersByRole(schoolId: string, roleName: string): Promise<LocalUsersResponse[]> {
    const users = await this.cloudDataSource
      .getRepository(CloudUser)
      .createQueryBuilder('user')
      .leftJoinAndSelect('user.school', 'school')
      .leftJoinAndSelect('user.role', 'role')
      .leftJoinAndSelect('user.batchEnrollments', 'batchEnrollments')
      .leftJoinAndSelect('batchEnrollments.batch', 'batch')
      .where('user.school_id = :schoolId', { schoolId })
      .andWhere('LOWER(role.name) = LOWER(:roleName)', { roleName })
      .andWhere('user.deleted_at IS NULL')
      .orderBy('user.created_at', 'DESC')
      .getMany();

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
      is_active: u.is_active,
      is_verified: u.is_verified,
      sync_status: u.sync_status,
      created_at: u.created_at,
      updated_at: u.updated_at,
      deleted_at: u.deleted_at,
    }));
  }

  private async ensureSchoolCode(school: CloudSchool): Promise<string> {
    if (school.school_code) return school.school_code;
    const schoolRepo = this.cloudDataSource.getRepository(CloudSchool);
    const all = await schoolRepo.find({ select: ['school_code'] });
    const codes = all.map((s) => s.school_code).filter(Boolean) as string[];
    const code = generateUniqueSchoolCode(school.name, codes);
    await schoolRepo.update({ id: school.id }, { school_code: code });
    school.school_code = code;
    return code;
  }

  async createTeacher(input: CreateTeacherInput, authUser: any) {
    if (authUser.role !== 'admin') {
      throw new UnauthorizedException('Only school admins can create teachers');
    }
    const userRepo = this.cloudDataSource.getRepository(CloudUser);
    const roleRepo = this.cloudDataSource.getRepository(CloudRole);
    const schoolRepo = this.cloudDataSource.getRepository(CloudSchool);
    const enrollRepo = this.cloudDataSource.getRepository(CloudUserClassEnrollment);

    const role = await roleRepo.findOne({ where: { name: 'teacher' } });
    const school = await schoolRepo.findOne({ where: { id: authUser.school_id } });
    if (!role || !school) throw new NotFoundException('Role or school not found');

    const schoolCode = await this.ensureSchoolCode(school);
    const loginId = await generateNextLoginId(
      this.cloudDataSource,
      school.id,
      schoolCode,
      'teacher',
    );
    const hashedPassword = await bcrypt.hash(input.password, 10);

    const saved = await userRepo.save(
      userRepo.create({
        email: input.email,
        first_name: input.first_name,
        last_name: input.last_name,
        password: hashedPassword,
        school,
        role,
        universal_id: uuidv4(),
        login_id: loginId,
        sync_status: 'synced',
      }),
    );

    if (input.class_ids?.length) {
      for (const cid of input.class_ids) {
        await enrollRepo.save(
          enrollRepo.create({
            id: uuidv4(),
            universal_id: saved.universal_id,
            user_id: saved.id,
            school_id: school.id,
            class_id: cid,
            is_current: true,
            sync_status: 'synced',
          }),
        );
      }
    }

    return {
      user: saved,
      message: `Teacher created with Login ID ${loginId}`,
    };
  }

  async createStudents(
    inputs: CreateStudentInput[],
    authUser: any,
  ): Promise<CreateStudentsResult> {
    if (!['admin', 'teacher'].includes(authUser.role)) {
      throw new UnauthorizedException('Only admins and teachers can create students');
    }

    const userRepo = this.cloudDataSource.getRepository(CloudUser);
    const roleRepo = this.cloudDataSource.getRepository(CloudRole);
    const schoolRepo = this.cloudDataSource.getRepository(CloudSchool);
    const batchEnrollRepo = this.cloudDataSource.getRepository(CloudUserBatchEnrollment);

    const role = await roleRepo.findOne({ where: { name: 'student' } });
    const school = await schoolRepo.findOne({ where: { id: authUser.school_id } });
    if (!role || !school) throw new NotFoundException('Role or school not found');

    const schoolCode = await this.ensureSchoolCode(school);
    const created: any[] = [];
    const failures: any[] = [];
    let offset = 0;

    for (let i = 0; i < inputs.length; i++) {
      const inp = inputs[i];
      try {
        const loginId = await generateNextLoginId(
          this.cloudDataSource,
          school.id,
          schoolCode,
          'student',
          offset++,
        );
        const hashedPassword = await bcrypt.hash(inp.password, 10);
        const saved = await userRepo.save(
          userRepo.create({
            email: inp.email,
            first_name: inp.first_name,
            last_name: inp.last_name,
            password: hashedPassword,
            school,
            role,
            universal_id: uuidv4(),
            login_id: loginId,
            sync_status: 'synced',
          }),
        );

        if (inp.batch_id) {
          await batchEnrollRepo.save(
            batchEnrollRepo.create({
              id: uuidv4(),
              universal_id: uuidv4(),
              user_id: saved.id,
              batch_id: inp.batch_id,
              school_id: school.id,
              academic_year: inp.academic_year || '2026-2027',
              status: 'active',
              enrolled_at: new Date(),
              sync_status: 'synced',
            }),
          );
        }

        created.push(saved);
      } catch (err) {
        failures.push({ index: i, email: inp.email, error: err.message });
      }
    }

    return {
      success: created,
      failures,
      totalAttempted: inputs.length,
      successCount: created.length,
      failureCount: failures.length,
    };
  }
}
