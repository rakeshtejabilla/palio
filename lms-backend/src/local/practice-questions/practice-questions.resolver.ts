import { Resolver, Query, Args, Context } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { PracticeQuestionsService } from './practice-questions.service';
import { PracticeQuestion } from '../../database/entities/local/practice-question.entity';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/guards/roles.decorator';
import { GetPracticeQuestionArgs } from './dto/get-practice-question.args';
import { AuthenticatedUser } from '../../common/types';
import { LocalResolver } from '../../common/decorators/resolver-type.decorator';
import { NetworkAccess, NetworkMode } from '../../common/guards/network.guard';

@LocalResolver()
@Resolver(() => PracticeQuestion)
export class PracticeQuestionsResolver {
  constructor(private practiceQuestionsService: PracticeQuestionsService) {}

  @Query(() => [PracticeQuestion], { name: 'getPracticeQuestion' })
  @NetworkAccess(NetworkMode.OFFLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher', 'student')
  async getPracticeQuestion(
    @Args() args: GetPracticeQuestionArgs,
    @Context('req') req: { user: AuthenticatedUser },
  ) {
    return this.practiceQuestionsService.getPracticeQuestion(
      args.deep_topic_id,
      req.user,
    );
  }
}
