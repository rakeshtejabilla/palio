import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { LocalUserQuestionStats } from '../../database/entities/local/user-question-stats.entity';
import { PracticeQuestion } from '../../database/entities/local/practice-question.entity';
import { DeepTopic } from '../../database/entities/local/deep-topic.entity';
import { LocalUserBatchEnrollment } from '../../database/entities/local/user-batch-enrollment.entity';
import { AuthenticatedUser } from '../../common/types';
import { AccessControlService } from '../../common/services/access-control.service';
import { EnrollmentService } from '../../common/services/enrollment.service';
import { SubmitAnswerInputData } from './dto/submit-answer-input-data.input';
import { SubmitAnswersResponse } from './dto/submit-answers-response.dto';
import { AggregatedUserSubmissionsDto } from './dto/aggregated-submissions.dto';
import { E_Verdict } from './enums/verdict.enum';
import { E_Blooms } from './enums/blooms.enum';
// import { UserSubmissionsDto } from './dto/response.dto';
// import { UserSubmissionsDto1 } from './dto/response1.dto';

const BLOOMS_LEVELS = [
  { id: 1, name: 'remember' },
  { id: 2, name: 'understand' },
  { id: 3, name: 'apply' },
  { id: 4, name: 'analyze' },
  { id: 5, name: 'evaluate' },
  { id: 6, name: 'create' },
];

@Injectable()
export class UserQuestionStatsService {
  constructor(
    @InjectRepository(LocalUserQuestionStats, 'local')
    private userQuestionStatsRepository: Repository<LocalUserQuestionStats>,
    @InjectRepository(PracticeQuestion, 'local')
    private practiceQuestionRepository: Repository<PracticeQuestion>,
    @InjectRepository(DeepTopic, 'local')
    private deepTopicRepository: Repository<DeepTopic>,
    @InjectRepository(LocalUserBatchEnrollment, 'local')
    private userBatchEnrollmentRepository: Repository<LocalUserBatchEnrollment>,
    private accessControlService: AccessControlService,
    private enrollmentService: EnrollmentService,
  ) {}

  async submitAnswers(
    verdict: E_Verdict,
    inputData: SubmitAnswerInputData[],
    user: AuthenticatedUser,
  ): Promise<SubmitAnswersResponse> {
    /* ─── validation ─── */
    if (!Array.isArray(inputData) || !inputData.length) {
      throw new BadRequestException('No answers supplied');
    }

    const { deep_topic_id } = inputData[0];
    if (!deep_topic_id || verdict === undefined) {
      throw new BadRequestException('deep_topic_id and verdict are required');
    }

    // Validate access for each deep_topic_id in the input data
    for (const data of inputData) {
      if (user.role === 'teacher') {
        await this.accessControlService.validateTeacherDeepTopicAccess(
          user,
          data.deep_topic_id,
        );
      } else if (user.role === 'student') {
        await this.accessControlService.validateStudentEnrollment(
          user,
          'deep_topic',
          data.deep_topic_id,
        );
      }
    }

    // Get the user's universal_id for consistent enrollment tracking
    const universal_id = await this.enrollmentService.getUserUniversalId(
      user.id,
    );

    // Get the user's active batch_id
    const activeBatchEnrollment =
      await this.userBatchEnrollmentRepository.findOne({
        where: {
          user_id: user.id,
          status: 'active',
        },
        order: { enrolled_at: 'DESC' }, // Get the most recent active enrollment
      });

    const userBatchId = activeBatchEnrollment?.batch_id || null;

    /* ─── last saved level ─── */
    const existing = await this.userQuestionStatsRepository.findOne({
      where: {
        user_id: user.id,
        deep_topic_id,
      },
      order: { answered_at: 'DESC' },
    });
    const currentLvl = existing?.blooms_id; // undefined on first run

    /* ─── decide level to SAVE ─── */
    let saveLvl: number;
    if (verdict === E_Verdict.PASSED) {
      if (existing?.verdict === E_Verdict.FAILED) {
        saveLvl = currentLvl || 1;
      } else {
        saveLvl = currentLvl
          ? Math.min(currentLvl + 1, E_Blooms.MAX_BLOOMS)
          : 1;
      }
    } else {
      if (existing?.verdict === E_Verdict.PASSED) {
        saveLvl = currentLvl || 1; // don't drop level if previously passed
      } else {
        saveLvl = currentLvl
          ? Math.max(currentLvl - 1, E_Blooms.MIN_BLOOMS)
          : 1;
      }
    }

    /* ─── persist submission ─── */

    // Fetch related PracticeQuestions and DeepTopics in advance for efficiency
    const practiceQuestionIds = inputData
      .map((d) => d.practice_question_id)
      .filter(Boolean);
    const deepTopicIds = inputData.map((d) => d.deep_topic_id).filter(Boolean);

    const practiceQuestions = practiceQuestionIds.length
      ? await this.practiceQuestionRepository.findByIds(practiceQuestionIds)
      : [];
    const deepTopics = deepTopicIds.length
      ? await this.deepTopicRepository.findByIds(deepTopicIds)
      : [];

    const userQuestionStatsToSave = inputData.map((data) => {
      const stats = new LocalUserQuestionStats();
      stats.universal_id = universal_id;
      stats.user_id = user.id;
      stats.school_id = user.school_id;
      stats.batch_id = userBatchId; // Use user's active batch enrollment
      stats.deep_topic_id = data.deep_topic_id;
      stats.practice_question_id = data.practice_question_id;
      stats.blooms_id = saveLvl;
      stats.time_taken = data.time_taken;
      stats.options = data.options;
      stats.answer = data.answer;
      stats.selected_answer = data.selected_answer;
      stats.solution = data.solution;
      stats.verdict = verdict;
      stats.answered_at = new Date();

      // Populate PracticeQuestion fields
      if (data.practice_question_id) {
        const pq = practiceQuestions.find(
          (q) => q.id === data.practice_question_id,
        );
        if (pq) {
          stats.question = pq.question;
          stats.label1 = pq.label1;
          stats.label2 = pq.label2;
          stats.label3 = pq.label3;
          stats.label4 = pq.label4;
        }
      }

      // Populate DeepTopic name
      if (data.deep_topic_id) {
        const dt = deepTopics.find((t) => t.id === data.deep_topic_id);
        if (dt) {
          stats.deep_topic_name = dt.name;
        }
      }

      return stats;
    });

    await this.userQuestionStatsRepository.save(userQuestionStatsToSave);

    /* ─── craft response ─── */
    if (verdict === E_Verdict.PASSED && saveLvl === E_Blooms.MAX_BLOOMS) {
      return { message: '🎉 Congrats! You have mastered this topic.' };
    }

    if (verdict === E_Verdict.FAILED && currentLvl === 1) {
      return { message: 'Saved', blooms_id: saveLvl, redirect: true };
    }

    return { message: 'Saved', blooms_id: saveLvl, redirect: false };
  }

  /** 🔁 Shared aggregator for both single and multi-user */
  private aggregateUserStats(rows: LocalUserQuestionStats[]) {
    const bloomIdToName = new Map<number, string>();
    for (const b of BLOOMS_LEVELS) bloomIdToName.set(b.id, b.name);

    const groupedByTopic = new Map<
      string | number,
      {
        deep_topic_id: number | string;
        deep_topic_name: string;
        blooms_data: Record<
          string,
          {
            passed_labels: Record<string, number>;
            failed_labels: Record<string, number>;
            passed_count: number;
            failed_count: number;
          }
        >;
      }
    >();

    for (const r of rows) {
      const deepTopicId = r.deep_topic_id;
      const deepTopicName = r.deep_topic_name || 'Unknown';
      const verdict = r.verdict?.toLowerCase() ?? 'failed';
      const bloomsId = r.blooms_id || 0;
      const bloomName =
        bloomIdToName.get(bloomsId) ?? `blooms_${bloomsId || 'unknown'}`;

      if (!groupedByTopic.has(deepTopicId)) {
        groupedByTopic.set(deepTopicId, {
          deep_topic_id: deepTopicId,
          deep_topic_name: deepTopicName,
          blooms_data: {},
        });
      }

      const topic = groupedByTopic.get(deepTopicId)!;

      if (!topic.blooms_data[bloomName]) {
        topic.blooms_data[bloomName] = {
          passed_labels: {},
          failed_labels: {},
          passed_count: 0,
          failed_count: 0,
        };
      }

      const bloomsData = topic.blooms_data[bloomName];
      const labels = [r.label1, r.label2, r.label3, r.label4].filter(Boolean);

      if (verdict === 'passed') {
        bloomsData.passed_count++;
        for (const label of labels) {
          bloomsData.passed_labels[label] =
            (bloomsData.passed_labels[label] || 0) + 1;
        }
      } else {
        bloomsData.failed_count++;
        for (const label of labels) {
          bloomsData.failed_labels[label] =
            (bloomsData.failed_labels[label] || 0) + 1;
        }
      }
    }

    return Array.from(groupedByTopic.values()).map((topic) => {
      const learning_profile = Object.entries(topic.blooms_data).map(
        ([blooms_level, data]) => {
          const verdicts_summary = [];

          if (data.passed_count > 0) {
            verdicts_summary.push({
              verdict: 'passed',
              count: data.passed_count,
              labels: data.passed_labels,
            });
          }

          if (data.failed_count > 0) {
            verdicts_summary.push({
              verdict: 'failed',
              count: data.failed_count,
              labels: data.failed_labels,
            });
          }

          return {
            blooms_level,
            verdicts_summary,
          };
        },
      );

      return {
        deep_topic_id: topic.deep_topic_id,
        deep_topic_name: topic.deep_topic_name,
        learning_profile,
      };
    });
  }


  /** ✅ Multi-user version (for admin/teacher view) */
  async getAllUsersSubmissionsAggregated(): Promise<
    AggregatedUserSubmissionsDto[]
  > {
    const rows = await this.userQuestionStatsRepository.find({
      select: [
        'user_id',
        'universal_id',
        'deep_topic_id',
        'deep_topic_name',
        'blooms_id',
        'verdict',
        'label1',
        'label2',
        'label3',
        'label4',
      ],
    });

    if (!rows.length) return [];

    const groupedByUser = new Map<
      string,
      { user_id: string; universal_id: string; rows: LocalUserQuestionStats[] }
    >();

    for (const r of rows) {
      if (!groupedByUser.has(r.user_id)) {
        groupedByUser.set(r.user_id, {
          user_id: r.user_id,
          universal_id: r.universal_id,
          rows: [],
        });
      }
      groupedByUser.get(r.user_id)!.rows.push(r);
    }

    return Array.from(groupedByUser.values()).map((user) => ({
      user_id: user.user_id,
      universal_id: user.universal_id,
      submissions: this.aggregateUserStats(user.rows),
    }));
  }
}
