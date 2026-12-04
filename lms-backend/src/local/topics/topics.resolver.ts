import { Resolver, Query, Args, Context, Mutation } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { TopicsService } from './topics.service';
import { Topic } from '../../database/entities/local/topic.entity';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/guards/roles.decorator';
import { GetTopicsBySubjectIdArgs } from './dto/get-topics-by-subject-id.args';
import { AuthenticatedUser, RequestWithUser } from '../../common/types';
import { AssignTopicToUserInput } from './dto/assign-topic-to-user.input';
import { AssignTopicSubTopicDeepTopicToUserInput } from './dto/assign-topic-subtopic-deeptopic-to-user.input';
import { LocalResolver } from '../../common/decorators/resolver-type.decorator';
import { NetworkAccess, NetworkMode } from '../../common/guards/network.guard';
import { AssignTopicToBatchInput } from './dto/assign-topic-to-batch.input';
import { AssignTopicSubTopicDeepTopicToBatchInput } from './dto/assign-topic-subtopic-deeptopic-to-batch.input';
import { UnassignTopicToUserInput } from './dto/unassign-topic-to-user.input';
import { UnassignTopicToBatchInput } from './dto/unassign-topic-to-batch.input';

@LocalResolver()
@Resolver(() => Topic)
export class TopicsResolver {
  constructor(private topicsService: TopicsService) {}

  @Query(() => [Topic], { name: 'getAllTopics' })
  @NetworkAccess(NetworkMode.OFFLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher', 'student')
  async getAllTopics(@Context('req') req: { user: AuthenticatedUser }) {
    return this.topicsService.getAllTopics(req.user);
  }

  @Query(() => [Topic], { name: 'getAllTopicsBySubjectId' })
  @NetworkAccess(NetworkMode.OFFLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher', 'student')
  async getAllTopicsBySubjectId(
    @Args() args: GetTopicsBySubjectIdArgs,
    @Context('req') req: { user: AuthenticatedUser },
  ) {
    return this.topicsService.getTopicsBySubjectId(args.subject_id, req.user);
  }

  @Mutation(() => Boolean, { name: 'assignTopicToUser' })
  @NetworkAccess(NetworkMode.OFFLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher')
  async assignTopicToUser(
    @Args('data') data: AssignTopicToUserInput,
    @Context('req') req: RequestWithUser,
  ) {
    return this.topicsService.assignTopicToUser(
      data.user_id,
      data.topic_id,
      req.user,
    );
  }

  @Mutation(() => Boolean, { name: 'assignTopicSubTopicDeepTopicToUser' })
  @NetworkAccess(NetworkMode.OFFLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher')
  async assignTopicSubTopicDeepTopicToUser(
    @Args('data') data: AssignTopicSubTopicDeepTopicToUserInput,
    @Context('req') req: RequestWithUser,
  ) {
    return this.topicsService.assignTopicSubTopicDeepTopicToUser(
      data.user_id,
      data.topic_id,
      req.user,
    );
  }

  @Mutation(() => Boolean, { name: 'assignTopicToBatch' })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher')
  async assignTopicToBatch(
    @Args('data') data: AssignTopicToBatchInput,
    @Context('req') req: { user: AuthenticatedUser },
  ) {
    return this.topicsService.assignTopicToBatch(
      data.batch_id,
      data.topic_id,
      data.academic_year,
      req.user,
    );
  }

  @Mutation(() => Boolean, { name: 'assignTopicSubTopicDeepTopicToUser' })
  @NetworkAccess(NetworkMode.OFFLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher')
  async assignTopicSubTopicDeepTopicToBatch(
    @Args('data') data: AssignTopicSubTopicDeepTopicToBatchInput,
    @Context('req') req: RequestWithUser,
  ) {
    return this.topicsService.assignTopicSubTopicDeepTopicToBatch(
      data.batch_id,
      data.topic_id,
      data.academic_year,
      req.user,
    );
  }

  @Mutation(() => Boolean, { name: 'unAssignTopicToUser' })
  @NetworkAccess(NetworkMode.OFFLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher')
  async unAssignTopicToUser(
    @Args('data')
    data: UnassignTopicToUserInput,
    @Context('req') req: RequestWithUser,
  ) {
    return this.topicsService.unAssignTopicToUser(
      data.user_id,
      data.topic_id,
      req.user,
    );
  }

  @Mutation(() => Boolean, { name: 'unAssignTopicToBatch' })
  @NetworkAccess(NetworkMode.OFFLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher')
  async unAssignTopicToBatch(
    @Args('data')
    data: UnassignTopicToBatchInput,
    @Context('req') req: RequestWithUser,
  ) {
    return this.topicsService.unAssignTopicToBatch(
      data.batch_id,
      data.topic_id,
      data.academic_year,
      req.user,
    );
  }
}
