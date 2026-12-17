import { Injectable, Logger } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { UserQuestionStats } from '../../database/entities/cloud/user-question-stats.entity';
import { UserDeepTopicSummary } from '../../database/entities/cloud/user-deep-topic-summary.entity';
import { LLMAnalysisJob } from '../../database/entities/cloud/llm-analysis-job.entity';
import { QueueService } from '../queue/queue.service';
import { GeminiService } from './gemini.service';
import { v4 as uuidv4 } from 'uuid';

export interface LLMTriggerOptions {
  schoolId: string;
  batchSize?: number;
  delay?: number;
  priority?: number;
  pushedRecordIds?: string[]; // Specific record IDs that were just pushed
  stats?: UserQuestionStats[]; // Already loaded records to analyse
}

export interface LLMTriggerResult {
  triggeredJobs: number;
  affectedUsers: number;
  affectedTopics: number;
  jobIds: string[];
  errors: string[];
}

/**
 * LLMQueueTriggerService - Handles triggering LLM analysis jobs after push operations
 * 
 * Logic:
 * - Groups user-topic combinations by school
 * - Identifies new users or new topics for users
 * - For existing user+topic combinations: includes historical + new data
 * - For new combinations: includes only new data for summary generation
 */
@Injectable()
export class LLMQueueTriggerService {
  private readonly logger = new Logger(LLMQueueTriggerService.name);

  constructor(
    @InjectDataSource('cloud') private cloudDataSource: DataSource,
    private queueService: QueueService,
    private geminiService: GeminiService,
  ) {}

  /**
   * Trigger LLM analysis jobs for recently pushed user question stats
   * Groups by school and creates separate jobs for better parallelization
   */
  async triggerAnalysisJobs(options: LLMTriggerOptions): Promise<LLMTriggerResult> {
    const result: LLMTriggerResult = {
      triggeredJobs: 0,
      affectedUsers: 0,
      affectedTopics: 0,
      jobIds: [],
      errors: [],
    };
    // Taken before loading, so answers given meanwhile count as not analysed
    const triggerTime = new Date().toISOString();
    const answerCounts = await this.countAnswers(options);

    try {
      // Get user question stats that need analysis - either specific IDs or recent stats
      const recentStats = options.stats
        ? options.stats
        : options.pushedRecordIds && options.pushedRecordIds.length > 0
        ? await this.getSpecificPushedStats(options.schoolId, options.pushedRecordIds)
        : await this.getRecentlyPushedStats(options.schoolId);
      
      if (recentStats.length === 0) {
        return result;
      }

      // Group by user-deep_topic combinations
      const userTopicGroups = this.groupStatsByUserAndTopic(recentStats);

      // Process each group and determine analysis type
      const analysisJobs = await this.prepareAnalysisJobs(userTopicGroups, options);

      const useQueue =
        process.env.IS_LOCAL_SERVER !== 'true' &&
        typeof this.queueService?.enqueueStatsAnalysis === 'function';

      // Enqueue jobs with school-based grouping for better organization,
      // or process directly in-process when queue/Redis is disabled (local server mode)
      for (const jobData of analysisJobs) {
        try {
          if (useQueue) {
            const job = await this.queueService.enqueueStatsAnalysis(
              jobData.submissionData,
              {
                // The job record below must exist before the job runs
                delay: options.delay || 1000,
                priority: options.priority || 1,
                attempts: 3,
              }
            );

            if (job) {
              // Create database record for job tracking
              await this.createJobRecord(job.id.toString(), options.schoolId, {
                affected_users: jobData.userCount,
                affected_topics: jobData.topicCount,
                job_metadata: {
                  batchSize: options.batchSize,
                  delay: options.delay,
                  priority: options.priority,
                  triggerTime,
                  pairs: jobData.pairs,
                  counts: jobData.pairs.map((p) => answerCounts.get(p) ?? 0),
                }
              });

              result.jobIds.push(job.id.toString());
              result.triggeredJobs++;
              result.affectedUsers += jobData.userCount;
              result.affectedTopics += jobData.topicCount;
            }
          } else {
            const directJobId = `local-${uuidv4()}`;
            const startTime = Date.now();
            await this.createJobRecord(directJobId, options.schoolId, {
              affected_users: jobData.userCount,
              affected_topics: jobData.topicCount,
              job_metadata: {
                batchSize: options.batchSize,
                mode: 'direct',
                triggerTime,
                pairs: jobData.pairs,
                counts: jobData.pairs.map((p) => answerCounts.get(p) ?? 0),
              },
            });

            const analysisResults =
              await this.geminiService.analyzeStudentSubmissions(jobData.submissionData);
            const savedResults = await this.saveSummaryResultsDirect(analysisResults);

            await this.updateJobStatus(directJobId, 'completed', {
              progress_percentage: 100,
              summaries_created: savedResults.saved,
              summaries_updated: savedResults.updated,
              processing_time_ms: Date.now() - startTime,
              completed_at: new Date(),
            });

            result.jobIds.push(directJobId);
            result.triggeredJobs++;
            result.affectedUsers += jobData.userCount;
            result.affectedTopics += jobData.topicCount;
          }
        } catch (error) {
          const errorMsg = `Failed to enqueue job: ${error.message}`;
          this.logger.error(errorMsg);
          result.errors.push(errorMsg);
        }
      }

    } catch (error) {
      this.logger.error(`LLM queue trigger failed: ${error.message}`, error.stack);
      result.errors.push(error.message);
      throw error;
    }

    return result;
  }

  /** Answers per 'user:deep_topic', to see later whether new ones arrived */
  private async countAnswers(
    options: LLMTriggerOptions,
  ): Promise<Map<string, number>> {
    const counts = new Map<string, number>();
    if (options.stats) {
      for (const s of options.stats) {
        const pair = `${s.user_id}:${s.deep_topic_id}`;
        counts.set(pair, (counts.get(pair) ?? 0) + 1);
      }
      return counts;
    }
    const rows = await this.cloudDataSource.query(
      `SELECT user_id || ':' || deep_topic_id AS pair, COUNT(*)::int AS count
       FROM user_question_stats
       WHERE school_id = $1 AND deleted_at IS NULL AND deep_topic_id IS NOT NULL
       GROUP BY 1`,
      [options.schoolId],
    );
    for (const row of rows) counts.set(row.pair, row.count);
    return counts;
  }

  /**
   * Get specific pushed user question stats by their IDs
   */
  private async getSpecificPushedStats(schoolId: string, recordIds: string[]): Promise<UserQuestionStats[]> {
    const statsRepo = this.cloudDataSource.getRepository(UserQuestionStats);
    
    // Validate all input parameters
    this.logger.debug(`getSpecificPushedStats called with schoolId: "${schoolId}" (length: ${schoolId?.length})`);
    this.logger.debug(`recordIds count: ${recordIds?.length}`);
    
    // Validate schoolId
    const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!schoolId || !uuidPattern.test(schoolId)) {
      throw new Error(`Invalid schoolId format: "${schoolId}"`);
    }
    
    // Validate all recordIds
    const invalidIds: string[] = [];
    recordIds?.forEach((id, index) => {
      this.logger.debug(`  recordId[${index}]: "${id}" (length: ${id?.length}, type: ${typeof id})`);
      if (!id || typeof id !== 'string' || !uuidPattern.test(id)) {
        invalidIds.push(id);
      }
    });
    
    if (invalidIds.length > 0) {
      this.logger.error(`Found ${invalidIds.length} invalid record IDs:`, invalidIds);
      throw new Error(`Invalid record ID format(s): ${JSON.stringify(invalidIds)}`);
    }
    
    return await statsRepo
      .createQueryBuilder('stats')
      .where('stats.school_id = :schoolId', { schoolId })
      .andWhere('stats.id IN (:...recordIds)', { recordIds })
      .andWhere('stats.sync_status = :syncStatus', { syncStatus: 'synced' })
      .orderBy('stats.user_id, stats.deep_topic_id, stats.answered_at')
      .getMany();
  }

  /**
   * Get recently synced user question stats for the school (fallback method)
   */
  private async getRecentlyPushedStats(schoolId: string): Promise<UserQuestionStats[]> {
    const statsRepo = this.cloudDataSource.getRepository(UserQuestionStats);
    
    // Get stats that were recently synced (last 1 hour) and have not been processed for LLM
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
    
    return await statsRepo
      .createQueryBuilder('stats')
      .where('stats.school_id = :schoolId', { schoolId })
      .andWhere('stats.sync_status = :syncStatus', { syncStatus: 'synced' })
      .andWhere('stats.updated_at >= :oneHourAgo', { oneHourAgo })
      .orderBy('stats.user_id, stats.deep_topic_id, stats.answered_at')
      .getMany();
  }

  /**
   * Group stats by user_id and deep_topic_id combinations
   */
  private groupStatsByUserAndTopic(
    stats: UserQuestionStats[]
  ): Map<string, UserQuestionStats[]> {
    const groups = new Map<string, UserQuestionStats[]>();

    for (const stat of stats) {
      if (!stat.user_id || !stat.deep_topic_id) continue;

      const key = `${stat.user_id}-${stat.deep_topic_id}`;
      if (!groups.has(key)) {
        groups.set(key, []);
      }
      groups.get(key)!.push(stat);
    }

    return groups;
  }

  /**
   * Prepare analysis jobs by determining whether to include historical data
   */
  private async prepareAnalysisJobs(
    userTopicGroups: Map<string, UserQuestionStats[]>,
    options: LLMTriggerOptions
  ): Promise<Array<{ submissionData: any; userCount: number; topicCount: number; pairs: string[] }>> {
    const summaryRepo = this.cloudDataSource.getRepository(UserDeepTopicSummary);
    const statsRepo = this.cloudDataSource.getRepository(UserQuestionStats);
    
    // Group by batches for better performance
    const batchSize = options.batchSize || 10;
    const jobs: Array<{ submissionData: any; userCount: number; topicCount: number; pairs: string[] }> = [];
    const entries = Array.from(userTopicGroups.entries());
    
    for (let i = 0; i < entries.length; i += batchSize) {
      const batch = entries.slice(i, i + batchSize);
      const userSubmissions: any[] = [];
      const processedUsers = new Set<string>();
      const processedTopics = new Set<string>();

      for (const [userTopicKey, newStats] of batch) {
        if (!newStats.length) continue;

        const userId = newStats[0].user_id;
        const deepTopicId = newStats[0].deep_topic_id;
        
        processedUsers.add(userId);
        processedTopics.add(deepTopicId.toString());

        // Check if summary already exists for this user-topic combination
        const existingSummary = await summaryRepo.findOne({
          where: { user_id: userId, deep_topic_id: deepTopicId },
        });

        let allStats: UserQuestionStats[];
        
        if (existingSummary) {
          // User + topic exists: include ALL historical data + new data
          allStats = await statsRepo.find({
            where: { 
              user_id: userId, 
              deep_topic_id: deepTopicId,
              school_id: options.schoolId 
            },
            order: { answered_at: 'ASC' }
          });
        } else {
          // New user or new topic: include only new records
          allStats = newStats;
        }

        // Convert to the format expected by LLM service
        const userSubmission = this.convertCloudStatsToSubmissionFormat(allStats);
        if (userSubmission) {
          userSubmissions.push(userSubmission);
        }
      }

      if (userSubmissions.length > 0) {
        jobs.push({
          submissionData: {
            data: {
              localUsersSubmissions: userSubmissions
            }
          },
          userCount: processedUsers.size,
          topicCount: processedTopics.size,
          pairs: batch.map(
            ([, s]) => `${s[0].user_id}:${s[0].deep_topic_id}`,
          ),
        });
      }
    }

    return jobs;
  }

  /**
   * Convert cloud UserQuestionStats to format expected by LLM analysis
   * Uses the same aggregation logic as local service but adapted for cloud entities
   */
  private convertCloudStatsToSubmissionFormat(stats: UserQuestionStats[]): any | null {
    if (!stats.length) return null;

    const firstStat = stats[0];
    
    // Use the same aggregation logic as the local service
    const submissions = this.aggregateCloudUserStats(stats);

    return {
      user_id: firstStat.user_id,
      universal_id: firstStat.universal_id,
      submissions
    };
  }

  /**
   * Aggregate cloud user stats using same logic as local service
   * This is adapted from UserQuestionStatsService.aggregateUserStats
   */
  private aggregateCloudUserStats(rows: UserQuestionStats[]) {
    const bloomIdToName = new Map<number, string>([
      [1, 'remember'],
      [2, 'understand'], 
      [3, 'apply'],
      [4, 'analyze'],
      [5, 'evaluate'],
      [6, 'create']
    ]);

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

      if (verdict === 'passed' || verdict === 'correct') {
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

  /**
   * Create a database record for job tracking
   */
  private async createJobRecord(
    redisJobId: string, 
    schoolId: string, 
    jobData: {
      affected_users: number;
      affected_topics: number;
      job_metadata: any;
    }
  ): Promise<LLMAnalysisJob> {
    try {
      const jobRepo = this.cloudDataSource.getRepository(LLMAnalysisJob);
      
      const jobRecord = jobRepo.create({
        redis_job_id: redisJobId,
        school_id: schoolId,
        status: 'queued',
        affected_users: jobData.affected_users,
        affected_topics: jobData.affected_topics,
        job_metadata: jobData.job_metadata,
        progress_percentage: 0,
      });

      const savedJob = await jobRepo.save(jobRecord);
      return savedJob;
    } catch (error) {
      this.logger.error(`Failed to create job record: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * Update job status in database
   */
  async updateJobStatus(
    redisJobId: string, 
    status: string, 
    updateData: Partial<LLMAnalysisJob> = {}
  ): Promise<void> {
    try {
      const jobRepo = this.cloudDataSource.getRepository(LLMAnalysisJob);
      
      const updateFields: any = { 
        status, 
        updated_at: new Date(),
        ...updateData 
      };

      // Set appropriate timestamp based on status
      if (status === 'processing' && !updateData.started_at) {
        updateFields.started_at = new Date();
      } else if (status === 'completed' && !updateData.completed_at) {
        updateFields.completed_at = new Date();
        if (updateData.started_at) {
          updateFields.processing_time_ms = Date.now() - new Date(updateData.started_at).getTime();
        }
      } else if (status === 'failed' && !updateData.failed_at) {
        updateFields.failed_at = new Date();
      }

      await jobRepo.update({ redis_job_id: redisJobId }, updateFields);
    } catch (error) {
      this.logger.error(`Failed to update job status: ${error.message}`, error.stack);
      // Don't throw here to avoid breaking the main process
    }
  }

  /**
   * Get comprehensive job analytics
   */
  async getJobAnalytics(schoolId?: string, days: number = 30): Promise<any> {
    try {
      const jobRepo = this.cloudDataSource.getRepository(LLMAnalysisJob);
      
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - days);

      let query = jobRepo
        .createQueryBuilder('job')
        .leftJoin('job.school', 'school')
        .where('job.created_at >= :startDate', { startDate });

      if (schoolId) {
        query = query.andWhere('job.school_id = :schoolId', { schoolId });
      }

      const rawResults = await query
        .select([
          'job.status',
          'COUNT(*) as count',
          'SUM(job.affected_users) as total_users',
          'SUM(job.affected_topics) as total_topics',
          'AVG(job.processing_time_ms) as avg_processing_time',
          'school.id as school_id',
          'school.name as school_name',
        ])
        .groupBy('job.status, school.id, school.name')
        .getRawMany();

      // Process results for response format
      const statusCounts = {};
      const schoolStats = new Map();
      let totalJobs = 0;
      let totalProcessingTime = 0;

      for (const row of rawResults) {
        const count = parseInt(row.count);
        totalJobs += count;
        
        // Aggregate status counts
        if (!statusCounts[row.status]) {
          statusCounts[row.status] = 0;
        }
        statusCounts[row.status] += count;

        // Aggregate school stats
        const schoolKey = row.school_id;
        if (!schoolStats.has(schoolKey)) {
          schoolStats.set(schoolKey, {
            schoolId: row.school_id,
            schoolName: row.school_name,
            totalJobs: 0,
            completedJobs: 0,
            failedJobs: 0,
            successRate: 0,
          });
        }
        
        const schoolStat = schoolStats.get(schoolKey);
        schoolStat.totalJobs += count;
        
        if (row.status === 'completed') {
          schoolStat.completedJobs += count;
        } else if (row.status === 'failed') {
          schoolStat.failedJobs += count;
        }

        if (row.avg_processing_time) {
          totalProcessingTime += parseFloat(row.avg_processing_time);
        }
      }

      // Calculate success rates for schools
      schoolStats.forEach((stat) => {
        if (stat.totalJobs > 0) {
          stat.successRate = (stat.completedJobs / stat.totalJobs) * 100;
        }
      });

      return {
        totalJobs,
        completedJobs: statusCounts['completed'] || 0,
        failedJobs: statusCounts['failed'] || 0,
        inProgressJobs: statusCounts['active'] || 0,
        queuedJobs: statusCounts['waiting'] || 0,
        averageProcessingTime: totalJobs > 0 ? totalProcessingTime / totalJobs / 1000 / 60 : 0, // Convert to minutes
        successRate: totalJobs > 0 ? ((statusCounts['completed'] || 0) / totalJobs) * 100 : 0,
        schoolStats: Array.from(schoolStats.values()),
      };
    } catch (error) {
      this.logger.error(`Failed to get job analytics: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * Get job history with filtering
   */
  async getJobHistory(options: {
    schoolId?: string;
    status?: string;
    limit: number;
    offset: number;
  }): Promise<LLMAnalysisJob[]> {
    try {
      const jobRepo = this.cloudDataSource.getRepository(LLMAnalysisJob);
      
      let query = jobRepo
        .createQueryBuilder('job')
        .leftJoinAndSelect('job.school', 'school')
        .orderBy('job.created_at', 'DESC')
        .limit(options.limit)
        .offset(options.offset);

      if (options.schoolId) {
        query = query.where('job.school_id = :schoolId', { schoolId: options.schoolId });
      }

      if (options.status) {
        const whereClause = options.schoolId ? 'job.status = :status' : 'job.status = :status';
        query = options.schoolId 
          ? query.andWhere(whereClause, { status: options.status })
          : query.where(whereClause, { status: options.status });
      }

      return await query.getMany();
    } catch (error) {
      this.logger.error(`Failed to get job history: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * Get job by ID
   */
  async getJobById(jobId: string): Promise<LLMAnalysisJob | null> {
    try {
      const jobRepo = this.cloudDataSource.getRepository(LLMAnalysisJob);
      
      return await jobRepo
        .createQueryBuilder('job')
        .leftJoinAndSelect('job.school', 'school')
        .where('job.job_id = :jobId', { jobId })
        .getOne();
    } catch (error) {
      this.logger.error(`Failed to get job by ID: ${error.message}`, error.stack);
      return null;
    }
  }

  private async saveSummaryResultsDirect(results: any[]): Promise<{
    saved: number;
    updated: number;
    errors: string[];
  }> {
    const summaryRepo = this.cloudDataSource.getRepository(UserDeepTopicSummary);
    const response = { saved: 0, updated: 0, errors: [] as string[] };

    for (const result of results) {
      try {
        const {
          user_id,
          universal_id,
          deep_topic_id,
          deep_topic_name,
          summary,
          verdict_summary,
          verdict_score,
        } = result;

        if (!user_id || !universal_id || !deep_topic_id || !summary) {
          response.errors.push('Invalid result data: missing required fields');
          continue;
        }

        const existing = await summaryRepo.findOne({
          where: { user_id, deep_topic_id },
        });

        if (existing) {
          await summaryRepo.update(
            { user_id, deep_topic_id },
            {
              summary,
              deep_topic_name,
              verdict_summary,
              verdict_score,
              sync_status: 'pending',
              updated_at: new Date(),
            },
          );
          response.updated++;
        } else {
          const userQuery = await this.cloudDataSource
            .getRepository('users')
            .createQueryBuilder('user')
            .select('user.school_id')
            .where('user.id = :userId', { userId: user_id })
            .getRawOne();

          if (!userQuery?.school_id) {
            response.errors.push(`School ID not found for user ${user_id}`);
            continue;
          }

          const newSummary = summaryRepo.create({
            id: uuidv4(),
            user_id,
            universal_id,
            school_id: userQuery.school_id,
            deep_topic_id,
            deep_topic_name,
            summary,
            verdict_summary,
            verdict_score,
            sync_status: 'pending',
          });

          await summaryRepo.save(newSummary);
          response.saved++;
        }
      } catch (error) {
        const errorMsg = `Failed to save summary for user ${result.user_id}, topic ${result.deep_topic_id}: ${error.message}`;
        this.logger.error(errorMsg);
        response.errors.push(errorMsg);
      }
    }

    return response;
  }

  /**
   * Get Bloom's taxonomy level name by ID
   */
  private getBloomsName(bloomsId: number): string {
    const bloomsLevels = {
      1: 'remember',
      2: 'understand', 
      3: 'apply',
      4: 'analyze',
      5: 'evaluate',
      6: 'create'
    };
    return bloomsLevels[bloomsId] || 'remember';
  }
}