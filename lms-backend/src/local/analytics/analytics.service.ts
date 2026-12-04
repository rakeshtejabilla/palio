import { Injectable, Logger, BadRequestException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { LocalUserDeepTopicSummary } from '../../database/entities/local/user-deep-topic-summary.entity';
import { User } from '../../database/entities/local/user.entity';
import { LocalStudentAnalyticsResponse, LocalDeepTopicAnalyticsDto } from './dto/student-analytics.dto';
import { AuthenticatedUser } from '../../common/types';

@Injectable()
export class AnalyticsService {
  private readonly logger = new Logger(AnalyticsService.name);

  constructor(
    @InjectRepository(LocalUserDeepTopicSummary, 'local')
    private userDeepTopicSummaryRepo: Repository<LocalUserDeepTopicSummary>,
    @InjectRepository(User, 'local')
    private userRepo: Repository<User>,
  ) {}

  async getStudentAnalysis(
    userId: string,
    user: AuthenticatedUser,
  ): Promise<LocalStudentAnalyticsResponse> {
    try {
      // First verify user exists and is a student
      const studentQuery = this.userRepo
        .createQueryBuilder('user')
        .leftJoinAndSelect('user.role', 'role')
        .leftJoinAndSelect('user.school', 'school')
        .where('user.id = :userId', { userId })
        .andWhere('user.deleted_at IS NULL');

      // Apply authorization
      if (user.role === 'teacher' && user.school_id) {
        // Teachers can only see students from their school
        studentQuery.andWhere('user.school_id = :userSchoolId', { 
          userSchoolId: user.school_id 
        });
      } else if (user.role === 'student') {
        // Students can only see their own data
        if (user.id !== userId) {
          throw new ForbiddenException('Access denied - students can only view their own analytics');
        }
      } else if (user.role !== 'admin') {
        throw new ForbiddenException('Access denied');
      }

      const student = await studentQuery.getOne();

      if (!student) {
        throw new NotFoundException('Student not found or access denied');
      }

      if (student.role?.name !== 'student') {
        throw new BadRequestException('User must be a student to get analytics');
      }

      // Get all deep topic summaries for this user
      const summaryQuery = this.userDeepTopicSummaryRepo
        .createQueryBuilder('summary')
        .where('summary.user_id = :userId', { userId })
        .andWhere('summary.deleted_at IS NULL');

      // Apply school filter for teachers
      if (user.role === 'teacher' && user.school_id) {
        summaryQuery.andWhere('summary.school_id = :userSchoolId', { 
          userSchoolId: user.school_id 
        });
      }

      const deepTopicSummaries = await summaryQuery
        .orderBy('summary.updated_at', 'DESC')
        .getMany();

      // Transform to DTO format
      const deepTopicsData: LocalDeepTopicAnalyticsDto[] = deepTopicSummaries.map(summary => ({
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
        universal_id: student.universal_id,
        first_name: student.first_name,
        last_name: student.last_name,
        email: student.email,
        school_name: student.school?.name || null,
        deep_topics_summary: deepTopicsData,
        total_deep_topics: deepTopicsData.length,
      };
    } catch (error) {
      this.logger.error(
        `Failed to get student analysis for user ${userId}: ${error.message}`,
        error.stack,
      );
      if (error instanceof BadRequestException || 
          error instanceof ForbiddenException || 
          error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException('Failed to retrieve student analytics data');
    }
  }
}