import { Resolver, Query, Args, Context, Mutation } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { SubjectsService } from './subjects.service';
import { Subject } from '../../database/entities/local/subject.entity';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/guards/roles.decorator';
import { GetSubjectsByClassIdArgs } from './dto/get-subjects-by-class-id.args';
import { AuthenticatedUser, RequestWithUser } from '../../common/types';
import { AssignSubjectToUserInput } from './dto/assign-subject-to-user.input';
import { AssignSubjectToTeacherInput } from './dto/assign-subject-to-teacher.input';
import { LocalResolver } from '../../common/decorators/resolver-type.decorator';
import { NetworkAccess, NetworkMode } from '../../common/guards/network.guard';
import { AssignSubjectToBatchInput } from './dto/assign-subject-to-batch.input';
import { UnassignSubjectToUserInput } from './dto/unassign-subject-to-user.input';
import { UnassignSubjectToBatchInput } from './dto/unassign-subject-to-batch.input';

@LocalResolver()
@Resolver(() => Subject)
export class SubjectsResolver {
  constructor(private subjectsService: SubjectsService) {}

  @Query(() => [Subject], { name: 'getSubjectsByUserEnrolledClasses' })
  @NetworkAccess(NetworkMode.OFFLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher', 'student')
  async getSubjectsByUserEnrolledClasses(@Args('userId') userId: string) {
    return this.subjectsService.getSubjectsByUserEnrolledClasses(userId);
  }

  @Query(() => [Subject], { name: 'getAllSubjects' })
  @NetworkAccess(NetworkMode.OFFLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher', 'student')
  async getAllSubjects(@Context('req') req: { user: AuthenticatedUser }) {
    return this.subjectsService.getAllSubjects(req.user);
  }

  @Query(() => [Subject], { name: 'getAllSubjectsByClassId' })
  @NetworkAccess(NetworkMode.OFFLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher', 'student')
  async getAllSubjectsByClassId(
    @Args() args: GetSubjectsByClassIdArgs,
    @Context('req') req: { user: AuthenticatedUser },
  ) {
    return this.subjectsService.getAllSubjectsByClassId(
      args.class_id,
      req.user,
    );
  }

  @Mutation(() => Boolean, { name: 'assignSubjectToUser' })
  @NetworkAccess(NetworkMode.OFFLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher')
  async assignSubjectToUser(
    @Args('data') data: AssignSubjectToUserInput,
    @Context('req') req: RequestWithUser,
  ) {
    return this.subjectsService.assignSubjectToUser(
      data.user_id,
      data.subject_id,
      req.user,
    );
  }

  @Mutation(() => Boolean, { name: 'assignSubjectToTeacher' })
  @NetworkAccess(NetworkMode.OFFLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  async assignSubjectToTeacher(
    @Args('data') data: AssignSubjectToTeacherInput,
    @Context('req') req: RequestWithUser,
  ) {
    return this.subjectsService.assignSubjectToTeacher(
      data.user_id,
      data.subject_ids,
      req.user,
    );
  }

  @Mutation(() => Boolean, { name: 'assignSubjectToBatch' })
  @NetworkAccess(NetworkMode.OFFLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher')
  async assignSubjectToBatch(
    @Args('data') data: AssignSubjectToBatchInput,
    @Context('req') req: RequestWithUser,
  ) {
    return this.subjectsService.assignSubjectToBatch(
      data.batch_id,
      data.subject_id,
      data.academic_year,
      req.user,
      data.assignAllContents,
    );
  }

  @Mutation(() => Boolean, { name: 'unAssignSubjectToUser' })
  @NetworkAccess(NetworkMode.OFFLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher')
  async unAssignSubjectToUser(
    @Args('data')
    data: UnassignSubjectToUserInput,
    @Context('req') req: RequestWithUser,
  ) {
    return this.subjectsService.unAssignSubjectToUser(
      data.user_id,
      data.subject_id,
      req.user,
    );
  }

  @Mutation(() => Boolean, { name: 'unAssignSubjectToBatch' })
  @NetworkAccess(NetworkMode.OFFLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher')
  async unAssignSubjectToBatch(
    @Args('data')
    data: UnassignSubjectToBatchInput,
    @Context('req') req: RequestWithUser,
  ) {
    return this.subjectsService.unAssignSubjectToBatch(
      data.batch_id,
      data.subject_id,
      data.academic_year,
      req.user,
    );
  }
}
