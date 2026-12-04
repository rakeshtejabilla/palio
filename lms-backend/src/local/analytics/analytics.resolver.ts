import { UseGuards } from '@nestjs/common';
import { Resolver, Query, Args, Context } from '@nestjs/graphql';
import { AnalyticsService } from './analytics.service';
import { LocalStudentAnalyticsResponse } from './dto/student-analytics.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/guards/roles.decorator';
import { AuthenticatedUser } from '../../common/types';

@Resolver()
export class AnalyticsResolver {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Query(() => LocalStudentAnalyticsResponse, { name: 'localStudentAnalysis' })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher', 'student')
  async getStudentAnalysis(
    @Args('userId', { type: () => String })
    userId: string,
    @Context('req') req: { user: AuthenticatedUser },
  ): Promise<LocalStudentAnalyticsResponse> {
    return this.analyticsService.getStudentAnalysis(userId, req.user);
  }
}