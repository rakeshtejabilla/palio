import { Resolver, Query, Mutation, Args, Context } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { LLMQueueTriggerService } from './llm-queue-trigger.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/guards/roles.decorator';
import { CloudResolver } from '../../common/decorators/resolver-type.decorator';
import { NetworkAccess, NetworkMode } from '../../common/guards/network.guard';
import { AuthenticatedUser } from '../../common/types';
import { JobAnalyticsResponse } from './dto/job-analytics-response.dto';
import { TriggerLLMAnalysisResponse } from './dto/trigger-llm-analysis-response.dto';
import { LLMAnalysisJob } from '../../database/entities/cloud/llm-analysis-job.entity';

/**
 * LLMAnalyticsResolver - GraphQL endpoints for LLM job analytics and monitoring
 */
@Resolver()
@CloudResolver()
export class LLMAnalyticsResolver {
  constructor(private llmQueueTriggerService: LLMQueueTriggerService) {}

  /**
   * Get comprehensive job analytics
   */
  @Query(() => JobAnalyticsResponse, {
    name: 'getLLMJobAnalytics',
  })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'superadmin')
  async getLLMJobAnalytics(
    @Args('schoolId', { nullable: true }) schoolId?: string,
    @Args('days', { nullable: true }) days?: number,
    @Context('req') req?: { user: AuthenticatedUser },
  ): Promise<JobAnalyticsResponse> {
    try {
      const filterDays = days || 30; // Default to last 30 days
      return await this.llmQueueTriggerService.getJobAnalytics(
        schoolId,
        filterDays,
      );
    } catch (error) {
      throw new Error(`Failed to get job analytics: ${error.message}`);
    }
  }

  /**
   * Get historical job records with filtering
   */
  @Query(() => [LLMAnalysisJob], {
    name: 'getLLMJobHistory',
  })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher', 'superadmin')
  async getLLMJobHistory(
    @Args('schoolId', { nullable: true }) schoolId?: string,
    @Args('status', { nullable: true }) status?: string,
    @Args('limit', { nullable: true }) limit?: number,
    @Args('offset', { nullable: true }) offset?: number,
    @Context('req') req?: { user: AuthenticatedUser },
  ): Promise<LLMAnalysisJob[]> {
    try {
      const options = {
        schoolId,
        status,
        limit: limit || 50,
        offset: offset || 0,
      };

      // If user is not superadmin, filter by their school
      if (req?.user?.role !== 'superadmin' && req?.user?.school_id) {
        options.schoolId = req.user.school_id;
      }

      return await this.llmQueueTriggerService.getJobHistory(options);
    } catch (error) {
      throw new Error(`Failed to get job history: ${error.message}`);
    }
  }

  /**
   * Get specific job details by database ID
   */
  @Query(() => LLMAnalysisJob, {
    name: 'getLLMJobDetail',
    nullable: true,
  })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher', 'superadmin')
  async getLLMJobDetail(
    @Args('jobId') jobId: string,
    @Context('req') req?: { user: AuthenticatedUser },
  ): Promise<LLMAnalysisJob | null> {
    try {
      const job = await this.llmQueueTriggerService.getJobById(jobId);

      // Security check - teachers can only see their school's jobs
      if (
        req?.user?.role === 'teacher' &&
        req.user.school_id !== job?.school_id
      ) {
        throw new Error('Unauthorized to view this job');
      }

      return job;
    } catch (error) {
      throw new Error(`Failed to get job detail: ${error.message}`);
    }
  }

  /**
   * Trigger LLM analysis for a school - called by local servers after data push
   */
  @Mutation(() => TriggerLLMAnalysisResponse, {
    name: 'triggerLLMAnalysis',
  })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher', 'superadmin') // Use local user's JWT token
  async triggerLLMAnalysis(
    @Args('schoolId') schoolId: string,
    @Args('batchSize', { nullable: true }) batchSize?: number,
    @Args('delay', { nullable: true }) delay?: number,
    @Args('priority', { nullable: true }) priority?: number,
    @Args('pushedRecordIds', { type: () => [String], nullable: true }) pushedRecordIds?: string[],
    @Context('req') req?: { user: AuthenticatedUser },
  ): Promise<TriggerLLMAnalysisResponse> {
    try {
      // Validate input parameters
      if (!schoolId || typeof schoolId !== 'string') {
        throw new Error('Invalid or missing schoolId parameter');
      }

      // Log authentication details for debugging
      console.log('LLM Trigger Request:', {
        schoolId,
        userRole: req?.user?.role,
        userSchoolId: req?.user?.school_id,
        hasUser: !!req?.user,
        batchSize,
        delay,
        priority,
        recordCount: pushedRecordIds?.length || 0,
      });

      // Security check - ensure user can access this school's data
      if (!req?.user) {
        throw new Error('Authentication required - no user found in request context');
      }
      
      if (req.user.role !== 'superadmin' && req.user.school_id !== schoolId) {
        throw new Error(`Unauthorized to trigger analysis for school ${schoolId}. User role: ${req.user.role}, User school: ${req.user.school_id}`);
      }

      const result = await this.llmQueueTriggerService.triggerAnalysisJobs({
        schoolId,
        batchSize: batchSize || 10,
        delay: delay || 5000,
        priority: priority || 2,
        pushedRecordIds, // Pass the specific record IDs
      });

      return {
        success: result.errors.length === 0,
        triggeredJobs: result.triggeredJobs,
        affectedUsers: result.affectedUsers,
        affectedTopics: result.affectedTopics,
        errors: result.errors,
        message: `Successfully triggered ${result.triggeredJobs} LLM analysis jobs for ${result.affectedUsers} users and ${result.affectedTopics} topics`,
      };
    } catch (error) {
      return {
        success: false,
        triggeredJobs: 0,
        affectedUsers: 0,
        affectedTopics: 0,
        errors: [error.message],
        message: `Failed to trigger LLM analysis: ${error.message}`,
      };
    }
  }
}
