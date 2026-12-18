import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  Logger,
} from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource, IsNull } from 'typeorm';
import { In } from 'typeorm';

// Cloud entities
import { School as CloudSchool } from '../../database/entities/cloud/school.entity';
import { User as CloudUser } from '../../database/entities/cloud/user.entity';
import { Role as CloudRole } from '../../database/entities/cloud/role.entity';
import { Batch as CloudBatch } from '../../database/entities/cloud/batch.entity';
import { UserBatchEnrollment as CloudUserBatchEnrollment } from '../../database/entities/cloud/user-batch-enrollment.entity';
import { UserClassEnrollment as CloudUserClassEnrollment } from '../../database/entities/cloud/user-class-enrollment.entity';
import { UserQuestionStats as CloudUserQuestionStats } from '../../database/entities/cloud/user-question-stats.entity';
import { UserDeepTopicSummary as CloudUserDeepTopicSummary } from '../../database/entities/cloud/user-deep-topic-summary.entity';
import { CloudSubject } from '../../database/entities/cloud/subject.entity';
import { CloudClass } from '../../database/entities/cloud/class.entity';
import { CloudSchoolSubjectAllocation } from '../../database/entities/cloud/school-subject-allocation.entity';
import { CloudSchoolClassAllocation } from '../../database/entities/cloud/school-class-allocation.entity';

// DTOs
import {
  PushUserRecord,
  PushBatchRecord,
  PushUserBatchEnrollmentRecord,
  PushUserClassEnrollmentRecord,
  PushUserQuestionStatRecord,
  SyncPushResponse,
  PulledRecordInput,
  PullSchoolResponse,
  PullUsersResponse,
  CloudUserPayload,
  PullDeepTopicSummaryResponse,
  PullCurriculumResponse,
  PullBatchesResponse,
  PullUserBatchEnrollmentsResponse,
  PullUserClassEnrollmentsResponse,
  PullUserQuestionStatsResponse,
} from './dto/sync.inputs';

@Injectable()
export class CloudSyncService {
  private readonly logger = new Logger(CloudSyncService.name);

  constructor(
    @InjectDataSource('cloud')
    private readonly cloudDataSource: DataSource,
  ) {}

  /**
   * A cloud-only school's data lives here; an old local server must not send
   * its outdated copy.
   */
  async assertAcceptsLocalData(schoolId: string): Promise<void> {
    const school = await this.cloudDataSource
      .getRepository(CloudSchool)
      .findOne({ where: { id: schoolId } });
    if (school?.cloud_only) {
      throw new ForbiddenException(
        'This school is in Cloud mode, so data from its local server is not accepted.',
      );
    }
  }

  /** Anything a pull would bring to the school's local server */
  async hasChangesForLocal(schoolId: string): Promise<boolean> {
    const [row] = await this.cloudDataSource.query(
      `SELECT EXISTS (SELECT 1 FROM users
                WHERE school_id = $1 AND sync_status = 'pending' AND deleted_at IS NULL)
           OR EXISTS (SELECT 1 FROM batches
                WHERE school_id = $1 AND sync_status = 'pending')
           OR EXISTS (SELECT 1 FROM user_batch_enrollment e
                JOIN users u ON u.id = e.user_id AND u.deleted_at IS NULL
                WHERE e.school_id = $1 AND e.sync_status = 'pending' AND e.deleted_at IS NULL)
           OR EXISTS (SELECT 1 FROM user_class_enrollment e
                JOIN users u ON u.id = e.user_id AND u.deleted_at IS NULL
                WHERE e.school_id = $1 AND e.sync_status = 'pending' AND e.deleted_at IS NULL)
           OR EXISTS (SELECT 1 FROM user_question_stats s
                JOIN users u ON u.id = s.user_id AND u.deleted_at IS NULL
                WHERE s.school_id = $1 AND s.sync_status = 'pending' AND s.deleted_at IS NULL)
         AS found`,
      [schoolId],
    );
    return row.found;
  }

  /**
   * Records changed on the cloud are 'pending' until the school's local server
   * confirms it stored them. A record edited again since then stays pending.
   */
  async acknowledgePull(
    schoolId: string,
    entity: string,
    records: PulledRecordInput[],
  ): Promise<number> {
    const targets = {
      USERS: CloudUser,
      BATCHES: CloudBatch,
      USER_BATCH_ENROLLMENTS: CloudUserBatchEnrollment,
      USER_CLASS_ENROLLMENTS: CloudUserClassEnrollment,
      USER_QUESTION_STATS: CloudUserQuestionStats,
    };
    const target = targets[entity];
    if (!target) throw new BadRequestException(`Unknown entity: ${entity}`);
    if (!records.length) return 0;

    const repo = this.cloudDataSource.getRepository<any>(target);
    const key = entity === 'USERS' ? 'universal_id' : 'id';
    const seenAt = new Map(
      records.map((r) => [r.id, new Date(r.updated_at).getTime()]),
    );
    const rows = await repo.find({
      where: {
        [key]: In([...seenAt.keys()]),
        ...(entity === 'USERS'
          ? { school: { id: schoolId } }
          : { school_id: schoolId }),
        sync_status: 'pending',
      },
      withDeleted: true,
    });
    const ids = rows
      .filter((r) => new Date(r.updated_at).getTime() === seenAt.get(r[key]))
      .map((r) => r.id);
    if (ids.length) {
      await repo.update(
        { id: In(ids) },
        // Keep updated_at: 'newer edit wins' depends on it
        { sync_status: 'synced', updated_at: () => 'updated_at' },
      );
    }
    return ids.length;
  }

  // ─── PULL: School ───────────────────────────────────────────────────────────

  async pullSchool(
    schoolId: string,
    lastPullAt?: Date,
  ): Promise<PullSchoolResponse> {
    this.logger.log(`[pull] school ${schoolId}`);
    const repo = this.cloudDataSource.getRepository(CloudSchool);
    const qb = repo
      .createQueryBuilder('s')
      .where('s.id = :schoolId', { schoolId })
      .andWhere('s.deleted_at IS NULL');

    if (lastPullAt) {
      qb.andWhere(
        '(s.sync_status = :pending OR (s.updated_at > :last AND s.sync_status != :synced))',
        { pending: 'pending', last: lastPullAt, synced: 'synced' },
      );
    }

    const school = await qb.getOne();
    if (!school) return { found: false };

    // Mark synced on cloud side
    await repo.update({ id: school.id }, { sync_status: 'synced' });

    return {
      found: true,
      school: {
        id: school.id,
        name: school.name,
        school_code: school.school_code,
        sync_status: 'synced',
        created_at: school.created_at,
        updated_at: school.updated_at,
      },
    };
  }

  // ─── PULL: Users ────────────────────────────────────────────────────────────

  async pullUsers(
    schoolId: string,
    hasLocalUsers: boolean,
    lastPullAt?: Date,
  ): Promise<PullUsersResponse> {
    this.logger.log(`[pull] users for school ${schoolId}`);
    const repo = this.cloudDataSource.getRepository(CloudUser);
    const qb = repo
      .createQueryBuilder('u')
      .leftJoinAndSelect('u.school', 'school')
      .leftJoinAndSelect('u.role', 'role')
      .where('u.school_id = :schoolId', { schoolId })
      .andWhere('u.deleted_at IS NULL');

    if (hasLocalUsers && lastPullAt) {
      qb.andWhere(
        '(u.sync_status = :pending OR (u.updated_at > :last AND u.sync_status != :synced))',
        { pending: 'pending', last: lastPullAt, synced: 'synced' },
      );
    }

    const users = await qb.getMany();

    const payload: CloudUserPayload[] = users.map((u) => ({
      cloud_id: u.id,
      universal_id: u.universal_id,
      login_id: u.login_id,
      email: u.email,
      first_name: u.first_name,
      last_name: u.last_name,
      phone_number: u.phone_number,
      password: u.password,
      is_active: u.is_active,
      is_verified: u.is_verified,
      role_name: u.role?.name,
      school_id: u.school?.id,
      sync_status: u.sync_status,
      updated_at: u.updated_at,
      created_at: u.created_at,
    }));

    return { users: payload, total: payload.length };
  }

  // ─── PULL: Deep Topic Summaries ─────────────────────────────────────────────

  async pullDeepTopicSummaries(
    schoolId: string,
    lastPullAt?: Date,
  ): Promise<PullDeepTopicSummaryResponse> {
    this.logger.log(`[pull] deep topic summaries for school ${schoolId}`);
    const summaryRepo = this.cloudDataSource.getRepository(CloudUserDeepTopicSummary);
    const userRepo = this.cloudDataSource.getRepository(CloudUser);

    const qb = summaryRepo
      .createQueryBuilder('s')
      .where('s.school_id = :schoolId', { schoolId })
      .andWhere('s.deleted_at IS NULL');

    if (lastPullAt) {
      qb.andWhere(
        '(s.sync_status = :pending OR (s.updated_at > :last AND s.sync_status != :synced))',
        { pending: 'pending', last: lastPullAt, synced: 'synced' },
      );
    } else {
      qb.andWhere('s.sync_status != :synced', { synced: 'synced' });
    }

    const summaries = await qb.getMany();

    // Resolve cloud user → universal_id
    const userIds = [...new Set(summaries.map((s) => s.user_id))];
    const cloudUsers = userIds.length
      ? await userRepo.find({ where: { id: In(userIds) } })
      : [];
    const uidMap = new Map(cloudUsers.map((u) => [u.id, u.universal_id]));

    return {
      summaries: summaries.map((s) => ({
        id: s.id,
        universal_id: s.universal_id,
        user_universal_id: uidMap.get(s.user_id) ?? '',
        school_id: s.school_id,
        deep_topic_id: s.deep_topic_id,
        deep_topic_name: s.deep_topic_name,
        summary: s.summary,
        verdict_summary: s.verdict_summary,
        verdict_score: s.verdict_score,
        sync_status: s.sync_status,
        updated_at: s.updated_at,
        created_at: s.created_at,
      })),
      total: summaries.length,
    };
  }

  // ─── PULL: Curriculum ───────────────────────────────────────────────────────

  async pullCurriculum(schoolId: string): Promise<PullCurriculumResponse> {
    this.logger.log(`[pull] curriculum for school ${schoolId}`);
    const allocationRepo = this.cloudDataSource.getRepository(CloudSchoolSubjectAllocation);
    const classAllocationRepo = this.cloudDataSource.getRepository(CloudSchoolClassAllocation);
    const subjectRepo = this.cloudDataSource.getRepository(CloudSubject);

    const classAllocations = await classAllocationRepo.find({
      where: { school_id: schoolId, is_active: true },
      relations: ['class'],
    });
    const allocatedClasses = classAllocations
      .filter((ca) => ca.class)
      .map((ca) => ({ id: ca.class.id, name: ca.class.name }));

    const allocations = await allocationRepo.find({
      where: { school_id: schoolId, is_active: true },
    });

    const subjectIds = allocations.map((a) => a.subject_id);
    if (!subjectIds.length) {
      return { classes: allocatedClasses, subjects: [], totalSubjects: 0, totalTopics: 0 };
    }

    const subjects = await subjectRepo.find({
      where: { id: In(subjectIds) },
      relations: [
        'class',
        'topics',
        'topics.subTopics',
        'topics.subTopics.deepTopics',
        'topics.subTopics.deepTopics.practiceQuestions',
      ],
      order: { id: 'ASC' },
    });

    let totalTopics = 0;
    const mappedSubjects = subjects.map((cs) => {
      const topics = (cs.topics ?? []).map((t) => {
        totalTopics++;
        return {
          id: t.id,
          name: t.name,
          subTopics: (t.subTopics ?? []).map((st) => ({
            id: st.id,
            name: st.name,
            deepTopics: (st.deepTopics ?? []).map((dt) => ({
              id: dt.id,
              name: dt.name,
              simulation_url: dt.simulation_url,
              practiceQuestions: (dt.practiceQuestions ?? []).map((q) => ({
                id: q.id,
                question: q.question,
                options: q.options,
                answer: q.answer,
                solution: q.solution,
                difficulty_level: q.difficulty_level,
                blooms_id: q.blooms_id,
                label1: q.label1,
                label2: q.label2,
              })),
            })),
          })),
        };
      });

      return {
        id: cs.id,
        name: cs.name,
        pdf_url: cs.pdf_url ?? null,
        class_id: cs.class_id,
        class: cs.class ? { id: cs.class.id, name: cs.class.name } : undefined,
        topics,
      };
    });

    return {
      classes: allocatedClasses,
      subjects: mappedSubjects,
      totalSubjects: mappedSubjects.length,
      totalTopics,
    };
  }

  // ─── PULL: Batches ──────────────────────────────────────────────────────────

  async pullBatches(
    schoolId: string,
    hasLocalBatches: boolean,
    lastPullAt?: Date,
  ): Promise<PullBatchesResponse> {
    this.logger.log(`[pull] batches for school ${schoolId}`);
    const batchRepo = this.cloudDataSource.getRepository(CloudBatch);
    const qb = batchRepo
      .createQueryBuilder('b')
      .withDeleted() // the school must learn about deletions too
      .where('b.school_id = :schoolId', { schoolId });

    if (hasLocalBatches && lastPullAt) {
      qb.andWhere(
        '(b.sync_status = :pending OR (b.updated_at > :last AND b.sync_status != :synced))',
        { pending: 'pending', last: lastPullAt, synced: 'synced' },
      );
    }

    const batches = await qb.getMany();
    return {
      batches: batches.map((b) => ({
        id: b.id,
        universal_id: b.universal_id,
        name: b.name,
        school_id: b.school_id,
        sync_status: b.sync_status,
        created_at: b.created_at,
        updated_at: b.updated_at,
        deleted_at: b.deleted_at,
      })),
      total: batches.length,
    };
  }

  // ─── PULL: User Batch Enrollments ───────────────────────────────────────────

  async pullUserBatchEnrollments(
    schoolId: string,
    hasLocalEnrollments: boolean,
    lastPullAt?: Date,
  ): Promise<PullUserBatchEnrollmentsResponse> {
    this.logger.log(`[pull] user batch enrollments for school ${schoolId}`);
    const enrollRepo = this.cloudDataSource.getRepository(CloudUserBatchEnrollment);
    const userRepo = this.cloudDataSource.getRepository(CloudUser);
    const batchRepo = this.cloudDataSource.getRepository(CloudBatch);

    const qb = enrollRepo
      .createQueryBuilder('e')
      .where('e.school_id = :schoolId', { schoolId })
      .andWhere('e.deleted_at IS NULL');

    if (hasLocalEnrollments && lastPullAt) {
      qb.andWhere(
        '(e.sync_status = :pending OR (e.updated_at > :last AND e.sync_status != :synced))',
        { pending: 'pending', last: lastPullAt, synced: 'synced' },
      );
    }

    const enrollments = await qb.getMany();
    const userIds = [...new Set(enrollments.map((e) => e.user_id))];
    const batchIds = [...new Set(enrollments.map((e) => e.batch_id))];

    const users = userIds.length
      ? await userRepo.find({ where: { id: In(userIds) } })
      : [];
    const batches = batchIds.length
      ? await batchRepo.find({ where: { id: In(batchIds) } })
      : [];

    const userUidMap = new Map(users.map((u) => [u.id, u.universal_id]));
    const batchUidMap = new Map(batches.map((b) => [b.id, b.universal_id]));

    const mapped = enrollments
      .filter((e) => userUidMap.has(e.user_id) && batchUidMap.has(e.batch_id))
      .map((e) => ({
        id: e.id,
        universal_id: e.universal_id,
        user_universal_id: userUidMap.get(e.user_id)!,
        batch_universal_id: batchUidMap.get(e.batch_id)!,
        school_id: e.school_id,
        academic_year: e.academic_year,
        status: e.status,
        enrolled_at: e.enrolled_at,
        completed_at: e.completed_at,
        created_at: e.created_at,
        updated_at: e.updated_at,
      }));

    return { enrollments: mapped, total: mapped.length };
  }

  // ─── PULL: User Class Enrollments ───────────────────────────────────────────

  async pullUserClassEnrollments(
    schoolId: string,
    hasLocalEnrollments: boolean,
    lastPullAt?: Date,
  ): Promise<PullUserClassEnrollmentsResponse> {
    this.logger.log(`[pull] user class enrollments for school ${schoolId}`);
    const enrollRepo = this.cloudDataSource.getRepository(CloudUserClassEnrollment);
    const userRepo = this.cloudDataSource.getRepository(CloudUser);
    const classRepo = this.cloudDataSource.getRepository(CloudClass);
    const subjectRepo = this.cloudDataSource.getRepository(CloudSubject);

    const qb = enrollRepo
      .createQueryBuilder('e')
      .where('e.school_id = :schoolId', { schoolId })
      .andWhere('e.deleted_at IS NULL');

    if (hasLocalEnrollments && lastPullAt) {
      qb.andWhere(
        '(e.sync_status = :pending OR (e.updated_at > :last AND e.sync_status != :synced))',
        { pending: 'pending', last: lastPullAt, synced: 'synced' },
      );
    }

    const enrollments = await qb.getMany();
    const userIds = [...new Set(enrollments.map((e) => e.user_id))];
    const classIds = [...new Set(enrollments.map((e) => e.class_id).filter(Boolean) as number[])];
    const subjectIds = [...new Set(enrollments.map((e) => e.subject_id).filter(Boolean) as number[])];

    const users = userIds.length ? await userRepo.find({ where: { id: In(userIds) } }) : [];
    const classes = classIds.length ? await classRepo.find({ where: { id: In(classIds) } }) : [];
    const subjects = subjectIds.length ? await subjectRepo.find({ where: { id: In(subjectIds) } }) : [];

    const userUidMap = new Map(users.map((u) => [u.id, u.universal_id]));
    const classNameMap = new Map(classes.map((c) => [c.id, c.name]));
    const subjectNameMap = new Map(subjects.map((s) => [s.id, s.name]));

    const mapped = enrollments
      .filter((e) => userUidMap.has(e.user_id))
      .map((e) => ({
        id: e.id,
        universal_id: e.universal_id,
        user_universal_id: userUidMap.get(e.user_id)!,
        school_id: e.school_id,
        class_id: e.class_id,
        class_name: e.class_id ? classNameMap.get(e.class_id) : undefined,
        subject_id: e.subject_id,
        subject_name: e.subject_id ? subjectNameMap.get(e.subject_id) : undefined,
        topic_id: e.topic_id,
        sub_topic_id: e.sub_topic_id,
        deep_topic_id: e.deep_topic_id,
        start_date: e.start_date ? new Date(e.start_date) : undefined,
        // The driver returns "date" columns as text, which GraphQL rejects
        end_date: e.end_date ? new Date(e.end_date) : undefined,
        is_current: e.is_current,
        created_at: e.created_at,
        updated_at: e.updated_at,
      }));

    return { enrollments: mapped, total: mapped.length };
  }

  // ─── PULL: User Question Stats ──────────────────────────────────────────────

  async pullUserQuestionStats(
    schoolId: string,
    hasLocalStats: boolean,
    lastPullAt?: Date,
  ): Promise<PullUserQuestionStatsResponse> {
    this.logger.log(`[pull] user question stats for school ${schoolId}`);
    const statsRepo = this.cloudDataSource.getRepository(CloudUserQuestionStats);
    const userRepo = this.cloudDataSource.getRepository(CloudUser);

    const qb = statsRepo
      .createQueryBuilder('s')
      .where('s.school_id = :schoolId', { schoolId })
      .andWhere('s.deleted_at IS NULL');

    if (hasLocalStats && lastPullAt) {
      qb.andWhere(
        '(s.sync_status = :pending OR (s.updated_at > :last AND s.sync_status != :synced))',
        { pending: 'pending', last: lastPullAt, synced: 'synced' },
      );
    }

    const stats = await qb.getMany();
    const userIds = [...new Set(stats.map((s) => s.user_id))];
    const users = userIds.length ? await userRepo.find({ where: { id: In(userIds) } }) : [];
    const userUidMap = new Map(users.map((u) => [u.id, u.universal_id]));

    const mapped = stats
      .filter((s) => userUidMap.has(s.user_id))
      .map((s) => ({
        id: s.id,
        universal_id: s.universal_id,
        user_universal_id: userUidMap.get(s.user_id)!,
        school_id: s.school_id,
        batch_id: s.batch_id,
        blooms_id: s.blooms_id,
        deep_topic_id: s.deep_topic_id,
        practice_question_id: s.practice_question_id,
        metadata: s.metadata,
        verdict: s.verdict,
        answered_at: s.answered_at,
        options: s.options,
        answer: s.answer,
        selected_answer: s.selected_answer,
        solution: s.solution,
        time_taken: s.time_taken,
        question: s.question,
        label1: s.label1,
        label2: s.label2,
        label3: s.label3,
        label4: s.label4,
        deep_topic_name: s.deep_topic_name,
        created_at: s.created_at,
        updated_at: s.updated_at,
      }));

    return { stats: mapped, total: mapped.length };
  }

  // ─── PUSH: Users ────────────────────────────────────────────────────────────

  async pushUsers(
    schoolId: string,
    records: PushUserRecord[],
  ): Promise<SyncPushResponse> {
    this.logger.log(`[push] ${records.length} users for school ${schoolId}`);
    const userRepo = this.cloudDataSource.getRepository(CloudUser);
    const roleRepo = this.cloudDataSource.getRepository(CloudRole);
    const schoolRepo = this.cloudDataSource.getRepository(CloudSchool);

    const errors: string[] = [];
    let processed = 0;

    for (const rec of records) {
      try {
        const existing = await userRepo.findOne({
          where: { universal_id: rec.universal_id },
        });

        if (existing) {
          if (rec.updated_at && new Date(rec.updated_at) > new Date(existing.updated_at)) {
            await userRepo.update(
              { universal_id: rec.universal_id },
              {
                email: rec.email,
                login_id: rec.login_id ?? existing.login_id,
                first_name: rec.first_name,
                last_name: rec.last_name,
                // Not sent by local servers without this field; null clears it
                phone_number:
                  rec.phone_number === undefined
                    ? existing.phone_number
                    : rec.phone_number,
                is_active: rec.is_active,
                is_verified: rec.is_verified,
                password: rec.password ?? existing.password,
                sync_status: 'synced',
                updated_at: rec.updated_at,
              },
            );
          }
        } else {
          const cloudSchool = await schoolRepo.findOne({ where: { id: schoolId } });
          if (!cloudSchool) throw new Error(`School ${schoolId} not found in cloud`);

          const cloudUser = userRepo.create({
            universal_id: rec.universal_id,
            login_id: rec.login_id,
            email: rec.email,
            first_name: rec.first_name,
            last_name: rec.last_name,
            phone_number: rec.phone_number,
            password: rec.password,
            is_active: rec.is_active,
            is_verified: rec.is_verified,
            sync_status: 'synced',
            created_at: rec.created_at,
            updated_at: rec.updated_at,
            school: cloudSchool,
          });

          if (rec.role_name) {
            const role = await roleRepo.findOne({ where: { name: rec.role_name } });
            if (role) cloudUser.role = role;
          }

          await userRepo.save(cloudUser);
        }
        processed++;
      } catch (err) {
        errors.push(`user ${rec.universal_id}: ${err.message}`);
        this.logger.error(`[push users] ${err.message}`);
      }
    }

    return {
      success: errors.length === 0,
      processedCount: processed,
      failedCount: records.length - processed,
      errors,
    };
  }

  // ─── PUSH: Batches ──────────────────────────────────────────────────────────

  async pushBatches(
    schoolId: string,
    records: PushBatchRecord[],
  ): Promise<SyncPushResponse> {
    this.logger.log(`[push] ${records.length} batches for school ${schoolId}`);
    const batchRepo = this.cloudDataSource.getRepository(CloudBatch);
    const schoolRepo = this.cloudDataSource.getRepository(CloudSchool);

    const cloudSchool = await schoolRepo.findOne({ where: { id: schoolId } });
    if (!cloudSchool) {
      return {
        success: false,
        processedCount: 0,
        failedCount: records.length,
        errors: [`School ${schoolId} not found in cloud`],
      };
    }

    const errors: string[] = [];
    let processed = 0;

    for (const rec of records) {
      try {
        const existing = await batchRepo.findOne({
          where: { universal_id: rec.universal_id },
          withDeleted: true,
        });
        if (existing) {
          if (rec.updated_at && new Date(rec.updated_at) > new Date(existing.updated_at)) {
            await batchRepo.update(
              { universal_id: rec.universal_id },
              {
                name: rec.name,
                school_id: schoolId,
                sync_status: 'synced',
                updated_at: rec.updated_at,
                deleted_at: rec.deleted_at ?? null,
              },
            );
            if (rec.deleted_at) {
              await this.cloudDataSource
                .getRepository(CloudUserBatchEnrollment)
                .update(
                  { batch_id: existing.id, deleted_at: IsNull() },
                  { deleted_at: rec.deleted_at, updated_at: rec.updated_at },
                );
            }
          }
        } else if (!rec.deleted_at) {
          const cloudBatch = batchRepo.create({
            id: rec.id,
            universal_id: rec.universal_id,
            name: rec.name,
            school_id: schoolId,
            school: cloudSchool,
            sync_status: 'synced',
            created_at: rec.created_at,
            updated_at: rec.updated_at,
          });
          await batchRepo.save(cloudBatch);
        }
        processed++;
      } catch (err) {
        errors.push(`batch ${rec.universal_id}: ${err.message}`);
      }
    }

    return {
      success: errors.length === 0,
      processedCount: processed,
      failedCount: records.length - processed,
      errors,
    };
  }

  // ─── PUSH: User Batch Enrollments ───────────────────────────────────────────

  async pushUserBatchEnrollments(
    schoolId: string,
    records: PushUserBatchEnrollmentRecord[],
  ): Promise<SyncPushResponse> {
    this.logger.log(`[push] ${records.length} batch enrollments for school ${schoolId}`);
    const enrollRepo = this.cloudDataSource.getRepository(CloudUserBatchEnrollment);
    const userRepo = this.cloudDataSource.getRepository(CloudUser);
    const batchRepo = this.cloudDataSource.getRepository(CloudBatch);

    const errors: string[] = [];
    let processed = 0;

    for (const rec of records) {
      try {
        const cloudUser = await userRepo.findOne({ where: { universal_id: rec.user_universal_id } });
        if (!cloudUser) throw new Error(`User ${rec.user_universal_id} not found in cloud`);

        const cloudBatch = await batchRepo.findOne({
          where: { universal_id: rec.batch_universal_id },
          withDeleted: true,
        });
        if (!cloudBatch) throw new Error(`Batch ${rec.batch_universal_id} not found in cloud`);
        if (cloudBatch.deleted_at) {
          processed++; // nothing to store: the batch was deleted on the cloud
          continue;
        }

        const existing = await enrollRepo.findOne({ where: { id: rec.id } });
        const data = {
          universal_id: rec.universal_id,
          user_id: cloudUser.id,
          batch_id: cloudBatch.id,
          school_id: schoolId,
          academic_year: rec.academic_year,
          enrolled_at: rec.enrolled_at,
          completed_at: rec.completed_at,
          status: rec.status,
          sync_status: 'synced',
          updated_at: rec.updated_at,
          created_at: rec.created_at,
        };

        if (existing) {
          if (rec.updated_at && new Date(rec.updated_at) > new Date(existing.updated_at)) {
            await enrollRepo.update({ id: rec.id }, data);
          }
        } else {
          await enrollRepo.save(enrollRepo.create({ id: rec.id, ...data }));
        }
        processed++;
      } catch (err) {
        errors.push(`batch-enrollment ${rec.id}: ${err.message}`);
      }
    }

    return {
      success: errors.length === 0,
      processedCount: processed,
      failedCount: records.length - processed,
      errors,
    };
  }

  // ─── PUSH: User Class Enrollments ───────────────────────────────────────────

  async pushUserClassEnrollments(
    schoolId: string,
    records: PushUserClassEnrollmentRecord[],
  ): Promise<SyncPushResponse> {
    this.logger.log(`[push] ${records.length} class enrollments for school ${schoolId}`);
    const enrollRepo = this.cloudDataSource.getRepository(CloudUserClassEnrollment);
    const userRepo = this.cloudDataSource.getRepository(CloudUser);

    const errors: string[] = [];
    let processed = 0;

    for (const rec of records) {
      try {
        const cloudUser = await userRepo.findOne({ where: { universal_id: rec.user_universal_id } });
        if (!cloudUser) throw new Error(`User ${rec.user_universal_id} not found in cloud`);

        const existing = await enrollRepo.findOne({ where: { id: rec.id } });
        const data = {
          universal_id: rec.universal_id ?? cloudUser.universal_id,
          user_id: cloudUser.id,
          school_id: schoolId,
          class_id: rec.class_id,
          subject_id: rec.subject_id,
          topic_id: rec.topic_id,
          sub_topic_id: rec.sub_topic_id,
          deep_topic_id: rec.deep_topic_id,
          start_date: rec.start_date,
          end_date: rec.end_date,
          is_current: rec.is_current,
          sync_status: 'synced',
          updated_at: rec.updated_at,
          created_at: rec.created_at,
        };

        if (existing) {
          // Newer edit wins, like the other entities
          if (
            !rec.updated_at ||
            new Date(rec.updated_at) > new Date(existing.updated_at)
          ) {
            await enrollRepo.update({ id: rec.id }, data);
          }
        } else {
          await enrollRepo.save(enrollRepo.create({ id: rec.id, ...data }));
        }
        processed++;
      } catch (err) {
        errors.push(`class-enrollment ${rec.id}: ${err.message}`);
      }
    }

    return {
      success: errors.length === 0,
      processedCount: processed,
      failedCount: records.length - processed,
      errors,
    };
  }

  // ─── PUSH: User Question Stats ──────────────────────────────────────────────

  async pushUserQuestionStats(
    schoolId: string,
    records: PushUserQuestionStatRecord[],
  ): Promise<SyncPushResponse & { pushedIds: string[] }> {
    this.logger.log(`[push] ${records.length} question stats for school ${schoolId}`);
    const statsRepo = this.cloudDataSource.getRepository(CloudUserQuestionStats);
    const userRepo = this.cloudDataSource.getRepository(CloudUser);

    const errors: string[] = [];
    let processed = 0;
    const pushedIds: string[] = [];

    for (const rec of records) {
      try {
        const cloudUser = await userRepo.findOne({ where: { universal_id: rec.user_universal_id } });
        if (!cloudUser) throw new Error(`User ${rec.user_universal_id} not found in cloud`);

        const existing = await statsRepo.findOne({ where: { id: rec.id } });
        const data = {
          universal_id: rec.universal_id,
          user_id: cloudUser.id,
          school_id: schoolId,
          batch_id: rec.batch_id,
          blooms_id: rec.blooms_id,
          deep_topic_id: rec.deep_topic_id,
          practice_question_id: rec.practice_question_id,
          metadata: rec.metadata,
          verdict: rec.verdict,
          answered_at: rec.answered_at,
          options: rec.options,
          answer: rec.answer,
          selected_answer: rec.selected_answer,
          solution: rec.solution,
          time_taken: rec.time_taken,
          question: rec.question,
          label1: rec.label1,
          label2: rec.label2,
          label3: rec.label3,
          label4: rec.label4,
          deep_topic_name: rec.deep_topic_name,
          sync_status: 'synced',
          updated_at: rec.updated_at,
          created_at: rec.created_at,
        };

        if (existing) {
          await statsRepo.update({ id: rec.id }, data);
        } else {
          await statsRepo.save(statsRepo.create({ id: rec.id, ...data }));
        }
        pushedIds.push(rec.id);
        processed++;
      } catch (err) {
        errors.push(`question-stat ${rec.id}: ${err.message}`);
      }
    }

    return {
      success: errors.length === 0,
      processedCount: processed,
      failedCount: records.length - processed,
      errors,
      pushedIds,
    };
  }

  // ─── DELETE: User ───────────────────────────────────────────────────────────

  async deleteCloudUser(
    universalId: string,
    schoolId: string,
  ): Promise<SyncPushResponse> {
    this.logger.log(`[delete] user universal_id=${universalId} from school ${schoolId}`);
    const userRepo = this.cloudDataSource.getRepository(CloudUser);
    const user = await userRepo.findOne({
      where: { universal_id: universalId, school: { id: schoolId } },
    });

    if (!user) {
      return {
        success: true,
        processedCount: 0,
        failedCount: 0,
        errors: [],
        message: 'User not found in cloud (already deleted or never pushed)',
      };
    }

    try {
      await userRepo.delete({ id: user.id });
      return { success: true, processedCount: 1, failedCount: 0, errors: [] };
    } catch (err) {
      return { success: false, processedCount: 0, failedCount: 1, errors: [err.message] };
    }
  }
}
