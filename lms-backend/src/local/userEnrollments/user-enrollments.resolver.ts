import { Resolver, Query, Args, Context } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { UserEnrollmentsService } from './user-enrollments.service';
import { User } from '../../database/entities/local/user.entity';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/guards/roles.decorator';
import {
  GetEnrolledUsersByClassIdArgs,
  GetEnrolledUsersBySubjectIdArgs,
  GetEnrolledUsersByTopicIdArgs,
  GetEnrolledUsersBySubTopicIdArgs,
  GetEnrolledUsersByDeepTopicIdArgs,
} from './dto/get-enrolled-users.args';
import { LocalUserClassEnrollment } from 'src/database/entities/local/user-class-enrollment.entity';
import { RequestWithUser } from 'src/common/types';
import { LocalResolver } from '../../common/decorators/resolver-type.decorator';
import { NetworkAccess, NetworkMode } from '../../common/guards/network.guard';

@LocalResolver()
@Resolver(() => User)
export class UserEnrollmentsResolver {
  constructor(
    private readonly userEnrollmentsService: UserEnrollmentsService,
  ) {}

  @Query(() => [LocalUserClassEnrollment], { name: 'getUserEnrollments' })
  @NetworkAccess(NetworkMode.OFFLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher', 'student')
  async getUserEnrollments(
    @Args('user_id') user_id: string,
    @Context('req') req: RequestWithUser,
  ) {
    return this.userEnrollmentsService.getUserEnrollments(user_id, req.user);
  }

  @Query(() => [User], { name: 'getEnrolledUsersByClassId' })
  @NetworkAccess(NetworkMode.OFFLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher')
  async getEnrolledUsersByClassId(@Args() args: GetEnrolledUsersByClassIdArgs) {
    return this.userEnrollmentsService.getEnrolledUsersByClassId(args.class_id);
  }

  @Query(() => [User], { name: 'getEnrolledUsersBySubjectId' })
  @NetworkAccess(NetworkMode.OFFLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher')
  async getEnrolledUsersBySubjectId(
    @Args() args: GetEnrolledUsersBySubjectIdArgs,
  ) {
    return this.userEnrollmentsService.getEnrolledUsersBySubjectId(
      args.subject_id,
    );
  }

  @Query(() => [User], { name: 'getEnrolledUsersByTopicId' })
  @NetworkAccess(NetworkMode.OFFLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher')
  async getEnrolledUsersByTopicId(@Args() args: GetEnrolledUsersByTopicIdArgs) {
    return this.userEnrollmentsService.getEnrolledUsersByTopicId(args.topic_id);
  }

  @Query(() => [User], { name: 'getEnrolledUsersBySubTopicId' })
  @NetworkAccess(NetworkMode.OFFLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher')
  async getEnrolledUsersBySubTopicId(
    @Args() args: GetEnrolledUsersBySubTopicIdArgs,
  ) {
    return this.userEnrollmentsService.getEnrolledUsersBySubTopicId(
      args.sub_topic_id,
    );
  }

  @Query(() => [User], { name: 'getEnrolledUsersByDeepTopicId' })
  @NetworkAccess(NetworkMode.OFFLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher')
  async getEnrolledUsersByDeepTopicId(
    @Args() args: GetEnrolledUsersByDeepTopicIdArgs,
  ) {
    return this.userEnrollmentsService.getEnrolledUsersByDeepTopicId(
      args.deep_topic_id,
    );
  }
}
