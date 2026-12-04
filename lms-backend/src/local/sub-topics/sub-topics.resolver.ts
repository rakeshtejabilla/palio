import { Resolver, Query, Args, Context, Mutation } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { SubTopicsService } from './sub-topics.service';
import { SubTopic } from '../../database/entities/local/sub-topic.entity';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/guards/roles.decorator';
import { GetSubTopicsByTopicIdArgs } from './dto/get-sub-topics-by-topic-id.args';
import { AuthenticatedUser, RequestWithUser } from '../../common/types';
import { AssignSubTopicToUserInput } from './dto/assign-subtopic-to-user.input';
import { LocalResolver } from '../../common/decorators/resolver-type.decorator';
import { NetworkAccess, NetworkMode } from '../../common/guards/network.guard';
import { AssignSubTopicToBatchInput } from './dto/assign-subtopic-to-batch.input';
import { UnassignSubTopicToUserInput } from './dto/unassign-subtopic-to-user.input';
import { UnassignSubTopicToBatchInput } from './dto/unassign-subtopic-to-batch.input';

@LocalResolver()
@Resolver(() => SubTopic)
export class SubTopicsResolver {
  constructor(private subTopicsService: SubTopicsService) {}

  @Query(() => [SubTopic], { name: 'getAllSubTopics' })
  @UseGuards(JwtAuthGuard)
  @UseGuards(RolesGuard)
  @Roles('admin', 'teacher', 'student')
  async getAllSubTopics(@Context('req') req: { user: AuthenticatedUser }) {
    return this.subTopicsService.getAllSubTopics(req.user);
  }

  @Query(() => [SubTopic], { name: 'getAllSubTopicsByTopicID' })
  @NetworkAccess(NetworkMode.OFFLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher', 'student')
  async getAllSubTopicsByTopicID(
    @Args() args: GetSubTopicsByTopicIdArgs,
    @Context('req') req: { user: AuthenticatedUser },
  ) {
    return this.subTopicsService.getAllSubTopicsByTopicId(
      args.topic_id,
      req.user,
    );
  }

  @Mutation(() => Boolean, { name: 'assignSubTopicToUser' })
  @NetworkAccess(NetworkMode.OFFLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher')
  async assignSubTopicToUser(
    @Args('data') data: AssignSubTopicToUserInput,
    @Context('req') req: RequestWithUser,
  ) {
    return this.subTopicsService.assignSubTopicToUser(
      data.user_id,
      data.sub_topic_id,
      req.user,
    );
  }

  @Mutation(() => Boolean, { name: 'assignSubTopicToBatch' })
  @NetworkAccess(NetworkMode.OFFLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher')
  async assignSubTopicToBatch(
    @Args('data') data: AssignSubTopicToBatchInput,
    @Context('req') req: RequestWithUser,
  ) {
    return this.subTopicsService.assignSubTopicToBatch(
      data.batch_id,
      data.sub_topic_id,
      data.academic_year,
      req.user,
    );
  }

  @Mutation(() => Boolean, { name: 'unAssignSubTopicToUser' })
  @NetworkAccess(NetworkMode.OFFLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher')
  async unAssignSubTopicToUser(
    @Args('data')
    data: UnassignSubTopicToUserInput,
    @Context('req') req: RequestWithUser,
  ) {
    return this.subTopicsService.unAssignSubTopicToUser(
      data.user_id,
      data.sub_topic_id,
      req.user,
    );
  }

  @Mutation(() => Boolean, { name: 'unAssignSubTopicToBatch' })
  @NetworkAccess(NetworkMode.OFFLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher')
  async unAssignSubTopicToBatch(
    @Args('data')
    data: UnassignSubTopicToBatchInput,
    @Context('req') req: RequestWithUser,
  ) {
    return this.subTopicsService.unAssignSubTopicToBatch(
      data.batch_id,
      data.sub_topic_id,
      data.academic_year,
      req.user,
    );
  }
}
