import { Resolver, Mutation, Args, Context, Query } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { UserQuestionStatsService } from './user-question-stats.service';
import { LocalUserQuestionStats } from '../../database/entities/local/user-question-stats.entity';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/guards/roles.decorator';
import { SubmitAnswerInputData } from './dto/submit-answer-input-data.input';
import { SubmitAnswersResponse } from './dto/submit-answers-response.dto';
import { E_Verdict } from './enums/verdict.enum';
import { AuthenticatedUser } from '../../common/types';
import { LocalResolver } from '../../common/decorators/resolver-type.decorator';
import { NetworkAccess, NetworkMode } from '../../common/guards/network.guard';
// import { UserSubmissionsDto } from './dto/response.dto';
// import { UserSubmissionsDto1 } from './dto/response1.dto';
// import { UserSubmissionsDto } from './dto/newresponse.dto';
import { AggregatedUserSubmissionsDto } from './dto/aggregated-submissions.dto';

@LocalResolver()
@Resolver(() => LocalUserQuestionStats)
export class UserQuestionStatsResolver {
  constructor(private userQuestionStatsService: UserQuestionStatsService) {}

  @Mutation(() => SubmitAnswersResponse, { name: 'submitAnswers' })
  @NetworkAccess(NetworkMode.OFFLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('student', 'admin', 'teacher')
  async submitAnswers(
    @Args('verdict', { type: () => E_Verdict }) verdict: E_Verdict,
    @Args('inputData', { type: () => [SubmitAnswerInputData] })
    inputData: SubmitAnswerInputData[],
    @Context('req') req: { user: AuthenticatedUser },
    @Args('leftEarly', { type: () => Boolean, nullable: true })
    leftEarly?: boolean,
  ): Promise<SubmitAnswersResponse> {
    return this.userQuestionStatsService.submitAnswers(
      verdict,
      inputData,
      req.user,
      leftEarly ?? false,
    );
  }

  // @Query(() => [UserSubmissionsDto], { name: 'localUsersSubmissions' })
  // @UseGuards(JwtAuthGuard, RolesGuard)
  // @Roles('admin', 'teacher')
  // async getUsersSubmissions() {
  //   return this.userQuestionStatsService.getAggregatedStatsForLLM();
  // }

  // @Query(() => [UserSubmissionsDto1], { name: 'localUsersSubmissions' })
  // @UseGuards(JwtAuthGuard, RolesGuard)
  // @Roles('admin', 'teacher')
  // async getUsersSubmissions() {
  //   return this.userQuestionStatsService.getAggregatedStatsForLLM1();
  // }

  @Query(() => [AggregatedUserSubmissionsDto], { name: 'localUsersSubmissions' })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher')
  async getUsersSubmissions() {
    return this.userQuestionStatsService.getAllUsersSubmissionsAggregated();
  }
}
