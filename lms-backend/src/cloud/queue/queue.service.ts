import { Injectable, Logger } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';

/**
 * QueueService - Manages BullMQ job enqueueing
 */
@Injectable()
export class QueueService {
  private readonly logger = new Logger(QueueService.name);
  private readonly isLocalServer: boolean;

  constructor(@InjectQueue('user-stats-analysis') private queue: Queue) {
    this.isLocalServer = process.env.IS_LOCAL_SERVER === 'true';
  }

  /**
   * Enqueue user stats for LLM analysis
   */
  async enqueueStatsAnalysis(
    submissionData: any,
    options?: {
      delay?: number;
      priority?: number;
      attempts?: number;
    },
  ): Promise<any> {

    if (this.isLocalServer) {
      this.logger.warn(
        '⚠️ Cannot enqueue jobs in LOCAL mode - queue disabled',
      );
      return null;
    }

    try {
      const job = await this.queue.add(
        'analyze-submissions',
        {
          submissionData,
        },
        {
          delay: options?.delay || 0,
          priority: options?.priority || 1,
          attempts: options?.attempts || 3,
          backoff: {
            type: 'exponential',
            delay: 2000,
          },
          removeOnComplete: false,
          removeOnFail: false,
        },
      );

      this.logger.log(`✅ Job ${job.id} enqueued for analysis`);

      return job;
    } catch (error) {
      this.logger.error(`Failed to enqueue job: ${error.message}`);
      throw error;
    }
  }

  /**
   * Get job status
   */
  async getJobStatus(jobId: string): Promise<any> {
    try {
      const job = await this.queue.getJob(jobId);

      if (!job) {
        return { status: 'NOT_FOUND' };
      }

      const state = await job.getState();
      const progress = job.progress();

      return {
        jobId,
        state,
        progress,
        data: job.data,
        result: job.returnvalue,
      };
    } catch (error) {
      this.logger.error(`Failed to get job status: ${error.message}`);
      throw error;
    }
  }

  /**
   * Get list of all jobs with basic information
   */
  async getJobsList(limit: number = 50): Promise<any> {
    if (this.isLocalServer) {
      this.logger.warn('⚠️ Cannot get jobs list in LOCAL mode');
      return { jobs: [], totalJobs: 0, activeJobs: 0, completedJobs: 0, failedJobs: 0, delayedJobs: 0 };
    }

    try {
      // Get jobs from different states
      const [waiting, active, completed, failed, delayed] = await Promise.all([
        this.queue.getJobs(['waiting'], 0, limit),
        this.queue.getJobs(['active'], 0, limit),
        this.queue.getJobs(['completed'], 0, limit),
        this.queue.getJobs(['failed'], 0, limit),
        this.queue.getJobs(['delayed'], 0, limit),
      ]);

      const allJobs = [...waiting, ...active, ...completed, ...failed, ...delayed];

      // Sort by creation time (newest first)
      allJobs.sort((a, b) => b.timestamp - a.timestamp);

      const jobs = await Promise.all(
        allJobs.slice(0, limit).map(async (job) => {
          const state = await job.getState();
          const failedReason = job.failedReason;
          const processedOn = job.processedOn;
          const finishedOn = job.finishedOn;

          return {
            jobId: job.id.toString(),
            state,
            progress: job.progress() || 0,
            createdAt: new Date(job.timestamp),
            processedAt: processedOn ? new Date(processedOn) : null,
            failedAt: state === 'failed' && finishedOn ? new Date(finishedOn) : null,
            errorMessage: failedReason || null,
            attempts: job.attemptsMade || 0,
            maxAttempts: job.opts.attempts || 3,
            schoolId: job.data?.submissionData?.schoolId || null,
            affectedUsers: job.returnvalue?.analyzed || null,
            affectedTopics: job.data?.submissionData?.data?.localUsersSubmissions?.length || null,
          };
        })
      );

      return {
        jobs,
        totalJobs: allJobs.length,
        activeJobs: active.length,
        completedJobs: completed.length,
        failedJobs: failed.length,
        delayedJobs: delayed.length,
      };
    } catch (error) {
      this.logger.error(`Failed to get jobs list: ${error.message}`);
      throw error;
    }
  }

  /**
   * Get detailed information about a specific job
   */
  async getJobDetail(jobId: string): Promise<any> {
    if (this.isLocalServer) {
      this.logger.warn('⚠️ Cannot get job detail in LOCAL mode');
      return null;
    }

    try {
      const job = await this.queue.getJob(jobId);

      if (!job) {
        return null;
      }

      const state = await job.getState();
      const failedReason = job.failedReason;
      const stackTrace = job.stacktrace;
      const processedOn = job.processedOn;
      const finishedOn = job.finishedOn;

      return {
        jobId: job.id.toString(),
        state,
        progress: job.progress() || 0,
        createdAt: new Date(job.timestamp),
        processedAt: processedOn ? new Date(processedOn) : null,
        completedAt: state === 'completed' && finishedOn ? new Date(finishedOn) : null,
        failedAt: state === 'failed' && finishedOn ? new Date(finishedOn) : null,
        errorMessage: failedReason || null,
        stackTrace: stackTrace || null,
        attempts: job.attemptsMade || 0,
        maxAttempts: job.opts.attempts || 3,
        jobData: job.data || {},
        result: job.returnvalue || null,
        delay: job.opts.delay || 0,
        priority: job.opts.priority || 1,
      };
    } catch (error) {
      this.logger.error(`Failed to get job detail: ${error.message}`);
      throw error;
    }
  }

  /**
   * Retry a failed job
   */
  async retryJob(jobId: string): Promise<any> {
    if (this.isLocalServer) {
      this.logger.warn('⚠️ Cannot retry job in LOCAL mode');
      return null;
    }

    try {
      const job = await this.queue.getJob(jobId);

      if (!job) {
        throw new Error(`Job ${jobId} not found`);
      }

      const state = await job.getState();

      if (state !== 'failed') {
        throw new Error(`Job ${jobId} is not in failed state (current state: ${state})`);
      }

      // Create a new job with the same data but fresh attempts
      const newJob = await this.enqueueStatsAnalysis(
        job.data.submissionData,
        {
          delay: 0,
          priority: job.opts.priority || 1,
          attempts: 3,
        }
      );

      this.logger.log(`✅ Retried job ${jobId} as new job ${newJob.id}`);

      return {
        jobId: jobId,
        status: 'RETRIED',
        message: `Job retried successfully`,
        newJobId: newJob.id.toString(),
      };
    } catch (error) {
      this.logger.error(`Failed to retry job: ${error.message}`);
      throw error;
    }
  }

  /**
   * Clear all pending jobs
   */
  async clearQueue(): Promise<void> {
    if (this.isLocalServer) {
      this.logger.warn('⚠️ Cannot clear queue in LOCAL mode');
      return;
    }

    try {
      await this.queue.clean(0, 'active');
      await this.queue.clean(0, 'delayed');
      await this.queue.clean(0, 'wait');
      this.logger.log('✅ Queue cleared');
    } catch (error) {
      this.logger.error(`Failed to clear queue: ${error.message}`);
      throw error;
    }
  }
}
