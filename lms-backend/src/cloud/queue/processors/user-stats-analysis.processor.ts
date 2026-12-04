import { Processor, Process } from '@nestjs/bull';
import { Job } from 'bull';
import { Logger } from '@nestjs/common';
import { GeminiService } from '../../llm/gemini.service';
import { UserDeepTopicSummary } from '../../../database/entities/cloud/user-deep-topic-summary.entity';
import { ConnectionService } from '../../../common/services/connection.service';
import { LLMQueueTriggerService } from '../../llm/llm-queue-trigger.service';
import { v4 as uuidv4 } from 'uuid';

/**
 * UserStatsAnalysisProcessor - Processes student stat analysis jobs from queue
 *
 * Triggered when:
 * 1. User submits answers (user-question-stats created)
 * 2. Stats are synced to cloud
 * 3. Job is queued for LLM analysis
 *
 * Flow:
 * USER SUBMITS ANSWERS (LOCAL)
 *     ↓
 * SYNC TO CLOUD
 *     ↓
 * QUEUE JOB (BullMQ)
 *     ↓
 * PROCESS HERE (LLM Analysis)
 */
@Processor('user-stats-analysis')
export class UserStatsAnalysisProcessor {
  private readonly logger = new Logger(UserStatsAnalysisProcessor.name);

  constructor(
    private geminiService: GeminiService,
    private connectionService: ConnectionService,
    private llmQueueTriggerService: LLMQueueTriggerService,
  ) {}

  /**
   * Main job handler - Analyze student submissions with LLM
   */
  @Process('analyze-submissions')
  async analyzeSubmissions(
    job: Job<{
      submissionData: any;
      studentIds?: string[];
      batchId?: string;
    }>,
  ) {
    const jobId = job.id.toString();
    const startTime = Date.now();

    try {
      this.logger.log(
        `🚀 Processing job ${jobId}: Analyzing student submissions`,
      );

      // Update job status to processing
      await this.llmQueueTriggerService.updateJobStatus(jobId, 'processing', {
        progress_percentage: 10,
        started_at: new Date(),
      });

      const { submissionData, studentIds, batchId } = job.data;

      // Update progress
      job.progress(25);
      await this.llmQueueTriggerService.updateJobStatus(jobId, 'processing', {
        progress_percentage: 25,
      });

      // Call Gemini service for analysis
      const results =
        await this.geminiService.analyzeStudentSubmissions(submissionData);

      this.logger.log(`✅ Analysis completed for ${results.length} students`);

      // Update progress
      job.progress(75);
      await this.llmQueueTriggerService.updateJobStatus(jobId, 'processing', {
        progress_percentage: 75,
      });

      // Save results to UserDeepTopicSummary table
      const savedResults = await this.saveSummaryResults(results);

      // Update progress to complete
      job.progress(100);
      const processingTime = Date.now() - startTime;
      await this.llmQueueTriggerService.updateJobStatus(jobId, 'completed', {
        progress_percentage: 100,
        summaries_created: savedResults.saved,
        summaries_updated: savedResults.updated,
        processing_time_ms: processingTime,
        completed_at: new Date(),
      });

      // Return results for storage/webhook
      return {
        success: true,
        analyzed: results.length,
        saved: savedResults.saved,
        updated: savedResults.updated,
        errors: savedResults.errors,
        results,
        batchId,
        processedAt: new Date().toISOString(),
      };
    } catch (error) {
      this.logger.error(`❌ Job ${jobId} failed: ${error.message}`);
      
      // Update job status to failed
      await this.llmQueueTriggerService.updateJobStatus(jobId, 'failed', {
        error_message: error.message,
        error_details: {
          stack: error.stack,
          timestamp: new Date().toISOString(),
        },
        failed_at: new Date(),
      });

      throw error;
    }
  }

  /**
   * Save or update analysis results in the UserDeepTopicSummary table
   */
  private async saveSummaryResults(results: any[]): Promise<{
    saved: number;
    updated: number;
    errors: string[];
  }> {
    const cloudDataSource = await this.connectionService.getConnection('cloud');
    const summaryRepo = cloudDataSource.getRepository(UserDeepTopicSummary);
    const response = { saved: 0, updated: 0, errors: [] };

    for (const result of results) {
      try {
        const { user_id, universal_id, deep_topic_id, deep_topic_name, summary, verdict_summary, verdict_score } = result;

        if (!user_id || !universal_id || !deep_topic_id || !summary) {
          response.errors.push(`Invalid result data: missing required fields`);
          continue;
        }

        // Check if summary already exists for this user-topic combination
        const existing = await summaryRepo.findOne({
          where: { user_id, deep_topic_id },
        });

        if (existing) {
          // Update existing summary (always override as per requirement)
          await summaryRepo.update(
            { user_id, deep_topic_id },
            { 
              summary,
              deep_topic_name,
              verdict_summary,
              verdict_score,
              sync_status: 'pending', // Mark for sync back to local
              updated_at: new Date(),
            }
          );
          response.updated++;
          this.logger.debug(`Updated summary for user ${user_id}, topic ${deep_topic_id}`);
        } else {
          // Create new summary - we need school_id from user
          const userQuery = await cloudDataSource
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
          this.logger.debug(`Saved new summary for user ${user_id}, topic ${deep_topic_id}`);
        }
      } catch (error) {
        const errorMsg = `Failed to save summary for user ${result.user_id}, topic ${result.deep_topic_id}: ${error.message}`;
        this.logger.error(errorMsg);
        response.errors.push(errorMsg);
      }
    }

    this.logger.log(
      `Summary save completed: ${response.saved} new, ${response.updated} updated, ${response.errors.length} errors`
    );

    return response;
  }


}

