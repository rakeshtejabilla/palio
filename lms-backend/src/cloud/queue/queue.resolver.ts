import { Resolver, Mutation, Query, Args, Context } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { QueueService } from './queue.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/guards/roles.decorator';
import { CloudResolver } from '../../common/decorators/resolver-type.decorator';
import { NetworkAccess, NetworkMode } from '../../common/guards/network.guard';
import { AuthenticatedUser } from '../../common/types';
import { EnqueueJobResponse } from './dto/enqueue-job-response.dto';
import { JobStatusResponse } from './dto/job-status-response.dto';
import { QueueJobsListResponse } from './dto/queue-jobs-list-response.dto';
import { QueueJobDetailResponse } from './dto/queue-job-detail-response.dto';
import { RetryJobResponse } from './dto/retry-job-response.dto';

/**
 * QueueResolver - GraphQL endpoints for queue management
 */
@Resolver()
@CloudResolver()
export class QueueResolver {
  constructor(private queueService: QueueService) {}

  /**
   * Enqueue student submissions for LLM analysis
   */
  @Mutation(() => EnqueueJobResponse, {
    name: 'enqueueStatsAnalysis',
  })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher', 'superadmin')
  async enqueueStatsAnalysis(
    @Args('submissionData') submissionDataStr: string,
    @Context('req') req: { user: AuthenticatedUser },
  ): Promise<EnqueueJobResponse> {
    try {
      const submissionData = JSON.parse(submissionDataStr);

      const job = await this.queueService.enqueueStatsAnalysis(submissionData, {
        delay: 0,
        priority: 1,
        attempts: 3,
      });

      return {
        jobId: job.id.toString(),
        status: 'QUEUED',
        message: `Job queued successfully for analysis`,
      };
    } catch (error) {
      throw new Error(`Failed to enqueue job: ${error.message}`);
    }
  }

  /**
   * Get status of a queued job
   */
  @Query(() => JobStatusResponse, {
    name: 'getJobStatus',
  })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher', 'superadmin')
  async getJobStatus(
    @Args('jobId') jobId: string,
    @Context('req') req: { user: AuthenticatedUser },
  ): Promise<JobStatusResponse> {
    try {
      const status = await this.queueService.getJobStatus(jobId);

      return {
        jobId,
        state: status.state,
        progress: status.progress,
        message: `Job status retrieved: ${status.state}`,
      };
    } catch (error) {
      throw new Error(`Failed to get job status: ${error.message}`);
    }
  }

  /**
   * Get list of all queue jobs with basic information
   */
  @Query(() => QueueJobsListResponse, {
    name: 'getQueueJobsList',
  })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher', 'superadmin')
  async getQueueJobsList(
    @Args('limit', { nullable: true }) limit: number = 50,
    @Context('req') req: { user: AuthenticatedUser },
  ): Promise<QueueJobsListResponse> {
    try {
      return await this.queueService.getJobsList(limit);
    } catch (error) {
      throw new Error(`Failed to get jobs list: ${error.message}`);
    }
  }

  /**
   * Get detailed information about a specific job
   */
  @Query(() => QueueJobDetailResponse, {
    name: 'getQueueJobDetail',
  })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher', 'superadmin')
  async getQueueJobDetail(
    @Args('jobId') jobId: string,
    @Context('req') req: { user: AuthenticatedUser },
  ): Promise<QueueJobDetailResponse> {
    try {
      const jobDetail = await this.queueService.getJobDetail(jobId);
      
      if (!jobDetail) {
        throw new Error(`Job ${jobId} not found`);
      }

      return jobDetail;
    } catch (error) {
      throw new Error(`Failed to get job detail: ${error.message}`);
    }
  }

  /**
   * Retry a failed job
   */
  @Mutation(() => RetryJobResponse, {
    name: 'retryJob',
  })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher', 'superadmin')
  async retryJob(
    @Args('jobId') jobId: string,
    @Context('req') req: { user: AuthenticatedUser },
  ): Promise<RetryJobResponse> {
    try {
      return await this.queueService.retryJob(jobId);
    } catch (error) {
      throw new Error(`Failed to retry job: ${error.message}`);
    }
  }

  /**
   * Clear all pending jobs
   */
  @Mutation(() => String, {
    name: 'clearQueueJobs',
  })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('superadmin')
  async clearQueueJobs(
    @Context('req') req: { user: AuthenticatedUser },
  ): Promise<string> {
    try {
      await this.queueService.clearQueue();
      return 'Queue cleared successfully';
    } catch (error) {
      throw new Error(`Failed to clear queue: ${error.message}`);
    }
  }
}
