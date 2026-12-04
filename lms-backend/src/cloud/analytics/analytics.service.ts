import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserDeepTopicSummary } from '../../database/entities/cloud/user-deep-topic-summary.entity';
import { User } from '../../database/entities/cloud/user.entity';
import { StudentAnalyticsResponse, DeepTopicAnalyticsDto } from './dto/student-analytics.dto';

@Injectable()
export class AnalyticsService {
  private readonly logger = new Logger(AnalyticsService.name);

  constructor(
    @InjectRepository(UserDeepTopicSummary, 'cloud')
    private userDeepTopicSummaryRepo: Repository<UserDeepTopicSummary>,
    @InjectRepository(User, 'cloud')
    private userRepo: Repository<User>,
  ) {}

  async getStudentAnalysis(userId: string): Promise<StudentAnalyticsResponse> {
    try {
      // First verify user exists and is a student
      const user = await this.userRepo.findOne({
        where: { id: userId, deleted_at: null },
        relations: ['role', 'school'],
      });

      if (!user) {
        throw new BadRequestException('User not found');
      }

      if (user.role?.name !== 'student') {
        throw new BadRequestException('User must be a student to get analytics');
      }

      // Get all deep topic summaries for this user
      const deepTopicSummaries = await this.userDeepTopicSummaryRepo.find({
        where: {
          user_id: userId,
          deleted_at: null,
        },
        order: {
          updated_at: 'DESC',
        },
      });

      // Transform to DTO format
      const deepTopicsData: DeepTopicAnalyticsDto[] = deepTopicSummaries.map(summary => ({
        id: summary.id,
        deep_topic_id: summary.deep_topic_id,
        deep_topic_name: summary.deep_topic_name,
        summary: summary.summary,
        verdict_summary: summary.verdict_summary,
        verdict_score: summary.verdict_score,
        created_at: summary.created_at,
        updated_at: summary.updated_at,
      }));

      return {
        user_id: userId,
        universal_id: user.universal_id,
        first_name: user.first_name,
        last_name: user.last_name,
        email: user.email,
        school_name: user.school?.name || null,
        deep_topics_summary: deepTopicsData,
        total_deep_topics: deepTopicsData.length,
      };
    } catch (error) {
      this.logger.error(
        `Failed to get student analysis for user ${userId}: ${error.message}`,
        error.stack,
      );
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException('Failed to retrieve student analytics data');
    }
  }
}