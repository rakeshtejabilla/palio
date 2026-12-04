import { ForbiddenException, Optional } from '@nestjs/common';
import { Resolver, Query, Args } from '@nestjs/graphql';
import { AnalyticsService } from './analytics.service';
import { StudentAnalyticsResponse } from './dto/student-analytics.dto';

@Resolver()
export class AnalyticsResolver {
  constructor(@Optional() private readonly service?: AnalyticsService) {}

  private ensureServiceAvailable(): AnalyticsService {
    if (!this.service) {
      throw new ForbiddenException(
        'Cloud service is not available. Please check your internet connection and ensure the cloud database is accessible.',
      );
    }
    return this.service;
  }

  @Query(() => StudentAnalyticsResponse)
  async getStudentAnalysis(
    @Args('userId', { type: () => String })
    userId: string,
  ): Promise<StudentAnalyticsResponse> {
    return this.ensureServiceAvailable().getStudentAnalysis(userId);
  }
}