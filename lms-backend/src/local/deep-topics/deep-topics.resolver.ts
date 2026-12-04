import { Resolver, Query, Args, Context, Mutation } from '@nestjs/graphql';
import { UnassignDeepTopicToUserInput } from './dto/unassign-deeptopic-to-user.input';
import { UnassignDeepTopicToBatchInput } from './dto/unassign-deeptopic-to-batch.input';
import { UseGuards } from '@nestjs/common';
import { DeepTopicsService } from './deep-topics.service';
import { DeepTopic } from '../../database/entities/local/deep-topic.entity';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/guards/roles.decorator';
import { GetDeepTopicsBySubTopicIdArgs } from './dto/get-deep-topics-by-sub-topic-id.args';
import { AssignDeepTopicToBatchInput } from './dto/assign-deeptopic-to-batch.input';
import { AuthenticatedUser, RequestWithUser } from '../../common/types';
import { LocalResolver } from '../../common/decorators/resolver-type.decorator';
import { NetworkAccess, NetworkMode } from '../../common/guards/network.guard';

@LocalResolver()
@Resolver(() => DeepTopic)
export class DeepTopicsResolver {
  constructor(private deepTopicsService: DeepTopicsService) {}

  @Query(() => [DeepTopic], { name: 'getAllDeepTopics' })
  @UseGuards(JwtAuthGuard)
  @UseGuards(RolesGuard)
  @Roles('admin', 'teacher', 'student')
  async getAllDeepTopics(@Context('req') req: { user: AuthenticatedUser }) {
    return this.deepTopicsService.getAllDeepTopics(req.user);
  }

  @Query(() => [DeepTopic], { name: 'getAllDeepTopicsBySubTopicId' })
  @NetworkAccess(NetworkMode.OFFLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher', 'student')
  async getAllDeepTopicsBySubTopicId(
    @Args() args: GetDeepTopicsBySubTopicIdArgs,
    @Context('req') req: { user: AuthenticatedUser },
  ) {
    return this.deepTopicsService.getAllDeepTopicsBySubTopicId(
      args.sub_topic_id,
      req.user,
    );
  }

  @Mutation(() => Boolean, { name: 'assignDeepTopicToUser' })
  @NetworkAccess(NetworkMode.OFFLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher')
  async assignDeepTopicToUser(
    @Args('user_id') user_id: string,
    @Args('deep_topic_id') deep_topic_id: number,
    @Context('req') req: { user: AuthenticatedUser },
  ): Promise<boolean> {
    return this.deepTopicsService.assignDeepTopicToUser(
      user_id,
      deep_topic_id,
      req.user,
    );
  }

  @Mutation(() => Boolean, { name: 'assignDeepTopicToBatch' })
  @NetworkAccess(NetworkMode.OFFLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher')
  async assignDeepTopicToBatch(
    @Args('data') data: AssignDeepTopicToBatchInput,
    @Context('req') req: RequestWithUser,
  ) {
    return this.deepTopicsService.assignDeepTopicToBatch(
      data.batch_id,
      data.deep_topic_id,
      data.academic_year,
      req.user,
    );
  }

  @Mutation(() => Boolean, { name: 'unAssignDeepTopicToUser' })
  @NetworkAccess(NetworkMode.OFFLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher')
  async unAssignDeepTopicToUser(
    @Args('data') data: UnassignDeepTopicToUserInput,
    @Context('req') req: { user: AuthenticatedUser },
  ): Promise<boolean> {
    return this.deepTopicsService.unAssignDeepTopicToUser(
      data.user_id,
      data.deep_topic_id,
      req.user,
    );
  }

  @Mutation(() => Boolean, { name: 'unAssignDeepTopicToBatch' })
  @NetworkAccess(NetworkMode.OFFLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher')
  async unAssignDeepTopicToBatch(
    @Args('data') data: UnassignDeepTopicToBatchInput,
    @Context('req') req: { user: AuthenticatedUser },
  ): Promise<boolean> {
    return this.deepTopicsService.unAssignDeepTopicToBatch(
      data.batch_id,
      data.deep_topic_id,
      data.academic_year,
      req.user,
    );
  }
}
