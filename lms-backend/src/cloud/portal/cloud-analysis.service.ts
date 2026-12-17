import { Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource, In } from 'typeorm';
import { LLMAnalysisJob } from '../../database/entities/cloud/llm-analysis-job.entity';
import { UserDeepTopicSummary } from '../../database/entities/cloud/user-deep-topic-summary.entity';
import { UserQuestionStats } from '../../database/entities/cloud/user-question-stats.entity';
import { LLMQueueTriggerService } from '../llm/llm-queue-trigger.service';

// A job that has not finished after this long is treated as lost
const STALE_JOB_MS = 30 * 60 * 1000;

/** Answers included in an analysis; older jobs only know their start time */
interface Covered {
  at: number;
  count?: number;
}

interface PairState {
  pair: string;
  waiting: number; // answers given since the last analysis
  running: boolean;
}

/**
 * Finds the answers that still need analysis. Students' answers are only
 * saved; analysis starts when an admin or teacher clicks Push.
 */
@Injectable()
export class CloudAnalysisService {
  constructor(
    @InjectDataSource('cloud') private readonly cloudDataSource: DataSource,
    private readonly llmTrigger: LLMQueueTriggerService,
  ) {}

  async getStatus(
    schoolId: string,
  ): Promise<{ waiting: number; running: boolean }> {
    const states = await this.getPairStates(schoolId);
    return {
      waiting: states.reduce((sum, s) => sum + s.waiting, 0),
      running: states.some((s) => s.running),
    };
  }

  /** Starts analysis for everything that is waiting. Returns the answer count. */
  async analyseWaiting(schoolId: string): Promise<number> {
    const due = (await this.getPairStates(schoolId)).filter((s) => s.waiting);
    if (!due.length) return 0;

    const pairs = new Set(due.map((s) => s.pair));
    const stats = await this.cloudDataSource
      .getRepository(UserQuestionStats)
      .find({
        where: {
          school_id: schoolId,
          user_id: In([...new Set(due.map((s) => s.pair.split(':')[0]))]),
        },
        order: { answered_at: 'ASC' },
      });

    const result = await this.llmTrigger.triggerAnalysisJobs({
      schoolId,
      stats: stats.filter((s) => pairs.has(`${s.user_id}:${s.deep_topic_id}`)),
    });
    if (result.errors.length) throw new Error(result.errors.join('; '));
    return due.reduce((sum, s) => sum + s.waiting, 0);
  }

  private async getPairStates(schoolId: string): Promise<PairState[]> {
    const [answers, summaries, jobs] = await Promise.all([
      this.cloudDataSource.getRepository(UserQuestionStats).find({
        select: ['id', 'user_id', 'deep_topic_id', 'answered_at'],
        where: { school_id: schoolId },
      }),
      this.cloudDataSource.getRepository(UserDeepTopicSummary).find({
        select: ['id', 'user_id', 'deep_topic_id', 'updated_at'],
        where: { school_id: schoolId },
      }),
      this.cloudDataSource.getRepository(LLMAnalysisJob).find({
        where: { school_id: schoolId },
        order: { created_at: 'ASC' },
      }),
    ]);

    const summaryAt = new Map(
      summaries.map((s) => [
        `${s.user_id}:${s.deep_topic_id}`,
        s.updated_at.getTime(),
      ]),
    );

    // Per student + topic: what the last finished job covered, and the last job
    const analysed = new Map<string, Covered>();
    const lastJob = new Map<string, Covered & { status: string }>();
    for (const job of jobs) {
      const at = new Date(job.job_metadata?.triggerTime).getTime();
      (job.job_metadata?.pairs ?? []).forEach((pair: string, i: number) => {
        const covered = { at, count: job.job_metadata.counts?.[i] };
        lastJob.set(pair, { status: job.status, ...covered });
        if (job.status === 'completed') analysed.set(pair, covered);
      });
    }

    const answerTimes = new Map<string, number[]>();
    for (const a of answers) {
      if (!a.deep_topic_id) continue;
      const pair = `${a.user_id}:${a.deep_topic_id}`;
      if (!answerTimes.has(pair)) answerTimes.set(pair, []);
      answerTimes.get(pair)!.push(a.answered_at.getTime());
    }

    return [...answerTimes].map(([pair, times]) => {
      const job = lastJob.get(pair);
      const running =
        (job?.status === 'queued' || job?.status === 'processing') &&
        Date.now() - job.at < STALE_JOB_MS;

      let covered: Covered = { at: -Infinity };
      if (running) covered = job;
      else if (job && job.status !== 'completed') {
        // Failed or lost: analyse everything again
      } else if (summaryAt.has(pair)) {
        // Older summaries have no job with pair details: use their own date
        covered = analysed.get(pair) ?? { at: summaryAt.get(pair)! };
      }
      // Compare counts, not dates: answers pushed from a school arrive later
      // than they were given
      const waiting =
        covered.count === undefined
          ? times.filter((t) => t > covered.at).length
          : Math.max(0, times.length - covered.count);
      return { pair, waiting, running };
    });
  }
}
