import { Args, Context, Int, Mutation, Query, Resolver } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/guards/roles.decorator';
import { CloudResolver } from '../../common/decorators/resolver-type.decorator';
import { NetworkAccess, NetworkMode } from '../../common/guards/network.guard';
import { RequestWithUser } from '../../common/types';
import { Batch } from '../../database/entities/cloud/batch.entity';
import { CloudSubject } from '../../database/entities/cloud/subject.entity';
import { CloudTopic } from '../../database/entities/cloud/topic.entity';
import { CloudSubTopic } from '../../database/entities/cloud/sub-topic.entity';
import { CloudDeepTopic } from '../../database/entities/cloud/deep-topic.entity';
import { User } from '../../database/entities/cloud/user.entity';
import { UserClassEnrollment } from '../../database/entities/cloud/user-class-enrollment.entity';
import { BatchInfoType } from '../../local/batch/types/batch-info.type';
import { BatchUserType } from '../../local/batch/types/batch-user.type';
import { LocalStudentAnalyticsResponse } from '../../local/analytics/dto/student-analytics.dto';
import { LocalStudentFiltersInput } from '../../local/students/dto/student-filters.input';
import {
  LocalPaginatedStudentsResponse,
  LocalStudentResponseDto,
} from '../../local/students/dto/student-response.dto';
import { CreateStudentInput } from '../../local/user/dto/create-student.input';
import { CreateStudentsResult } from '../../local/user/dto/create-students-result.dto';
import { CreateTeacherInput } from '../../local/user/dto/create-teacher.input';
import { CreateTeacherResponse } from '../../local/user/dto/create-teacher-response.dto';
import { LocalUsersResponse } from '../../local/user/dto/local-users-response.dto';
import { UpdateUserDto } from '../../local/user/dto/update-user.input';
import {
  PromoteBatchInput,
  PromoteBatchResult,
} from '../../local/batch/types/promote-batch.type';
import {
  GetEnrolledUsersByClassIdArgs,
  GetEnrolledUsersBySubjectIdArgs,
  GetEnrolledUsersByTopicIdArgs,
  GetEnrolledUsersBySubTopicIdArgs,
  GetEnrolledUsersByDeepTopicIdArgs,
} from '../../local/userEnrollments/dto/get-enrolled-users.args';
import { UnassignClassToUserInput } from '../../local/classes/dto/unassign-class-to-user.input';
import { UnassignClassToBatchInput } from '../../local/classes/dto/unassign-class-to-batch.input';
import { AssignSubjectToTeacherInput } from '../../local/subjects/dto/assign-subject-to-teacher.input';
import { GetSubjectsByClassIdArgs } from '../../local/subjects/dto/get-subjects-by-class-id.args';
import { AssignDeepTopicToBatchInput } from '../../local/deep-topics/dto/assign-deeptopic-to-batch.input';
import { AssignSubTopicToBatchInput } from '../../local/sub-topics/dto/assign-subtopic-to-batch.input';
import { AssignSubTopicToUserInput } from '../../local/sub-topics/dto/assign-subtopic-to-user.input';
import { AssignSubjectToBatchInput } from '../../local/subjects/dto/assign-subject-to-batch.input';
import { AssignSubjectToUserInput } from '../../local/subjects/dto/assign-subject-to-user.input';
import { AssignTopicSubTopicDeepTopicToUserInput } from '../../local/topics/dto/assign-topic-subtopic-deeptopic-to-user.input';
import { AssignTopicToBatchInput } from '../../local/topics/dto/assign-topic-to-batch.input';
import { AssignTopicToUserInput } from '../../local/topics/dto/assign-topic-to-user.input';
import { UnassignDeepTopicToBatchInput } from '../../local/deep-topics/dto/unassign-deeptopic-to-batch.input';
import { UnassignDeepTopicToUserInput } from '../../local/deep-topics/dto/unassign-deeptopic-to-user.input';
import { UnassignSubTopicToBatchInput } from '../../local/sub-topics/dto/unassign-subtopic-to-batch.input';
import { UnassignSubTopicToUserInput } from '../../local/sub-topics/dto/unassign-subtopic-to-user.input';
import { UnassignSubjectToBatchInput } from '../../local/subjects/dto/unassign-subject-to-batch.input';
import { UnassignSubjectToUserInput } from '../../local/subjects/dto/unassign-subject-to-user.input';
import { UnassignTopicToBatchInput } from '../../local/topics/dto/unassign-topic-to-batch.input';
import { UnassignTopicToUserInput } from '../../local/topics/dto/unassign-topic-to-user.input';
import { CloudPortalService } from './cloud-portal.service';
import { CloudSchoolAdminService } from './cloud-school-admin.service';

/**
 * User management, curriculum assignment and analytics on the cloud site: the
 * same operations as the local resolvers, so the same pages work on both.
 */
@Resolver()
@CloudResolver()
export class CloudSchoolAdminResolver {
  constructor(
    private readonly service: CloudSchoolAdminService,
    private readonly portal: CloudPortalService,
  ) {}

  @Query(() => [LocalUsersResponse], { name: 'localUsers' })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher')
  async localUsers(
    @Args('role', { type: () => String, nullable: true }) role: string,
    @Context('req') req: RequestWithUser,
  ): Promise<LocalUsersResponse[]> {
    return this.service.getUsers(req.user, role);
  }

  @Mutation(() => CreateTeacherResponse, { name: 'createTeacher' })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  async createTeacher(
    @Args('input') input: CreateTeacherInput,
    @Context('req') req: RequestWithUser,
  ): Promise<CreateTeacherResponse> {
    return this.service.createTeacher(input, req.user);
  }

  @Mutation(() => CreateStudentsResult, { name: 'createStudents' })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher')
  async createStudents(
    @Args('inputs', { type: () => [CreateStudentInput] })
    inputs: CreateStudentInput[],
    @Context('req') req: RequestWithUser,
  ): Promise<CreateStudentsResult> {
    return this.service.createStudents(inputs, req.user);
  }

  @Mutation(() => Boolean, { name: 'updateUser' })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  async updateUser(
    @Args('user_id') userId: string,
    @Args('updateUserDto') dto: UpdateUserDto,
    @Context('req') req: RequestWithUser,
  ): Promise<boolean> {
    return this.service.updateUser(userId, dto, req.user);
  }

  @Mutation(() => Boolean, { name: 'softDeleteUser' })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  async softDeleteUser(
    @Args('user_id') userId: string,
    @Context('req') req: RequestWithUser,
  ): Promise<boolean> {
    return this.service.deleteUser(userId, req.user);
  }

  /** Returns how many users were deleted */
  @Mutation(() => Int, { name: 'softDeleteUsers' })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  async softDeleteUsers(
    @Args('user_ids', { type: () => [String] }) userIds: string[],
    @Context('req') req: RequestWithUser,
  ): Promise<number> {
    return this.service.deleteUsers(userIds, req.user);
  }

  @Mutation(() => Boolean, { name: 'removeUser' })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  async removeUser(
    @Args('user_id') userId: string,
    @Context('req') req: RequestWithUser,
  ): Promise<boolean> {
    return this.service.deleteUser(userId, req.user);
  }

  @Mutation(() => Boolean, { name: 'assignStudentCurriculum' })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  async assignStudentCurriculum(
    @Args('user_id') userId: string,
    @Args('class_ids', { type: () => [Int] }) classIds: number[],
    @Args('subject_ids', { type: () => [Int] }) subjectIds: number[],
    @Context('req') req: RequestWithUser,
  ): Promise<boolean> {
    return this.service.assignStudentCurriculum(userId, classIds, subjectIds, req.user);
  }

  @Mutation(() => Boolean, { name: 'assignTeacherCurriculum' })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  async assignTeacherCurriculum(
    @Args('user_id') userId: string,
    @Args('class_ids', { type: () => [Int] }) classIds: number[],
    @Args('subject_ids', { type: () => [Int] }) subjectIds: number[],
    @Context('req') req: RequestWithUser,
  ): Promise<boolean> {
    return this.service.assignTeacherCurriculum(
      userId,
      classIds,
      subjectIds,
      req.user,
    );
  }

  @Mutation(() => Boolean, { name: 'assignSubjectToTeacher' })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  async assignSubjectToTeacher(
    @Args('data') data: AssignSubjectToTeacherInput,
    @Context('req') req: RequestWithUser,
  ): Promise<boolean> {
    return this.service.assignSubjectsToTeacher(
      data.user_id,
      data.subject_ids,
      req.user,
    );
  }

  @Mutation(() => Boolean, { name: 'assignSubjectToUser' })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher')
  async assignSubjectToUser(
    @Args('data') data: AssignSubjectToUserInput,
    @Context('req') req: RequestWithUser,
  ): Promise<boolean> {
    return this.service.assignToUser(
      'subject',
      data.user_id,
      data.subject_id,
      req.user,
    );
  }

  @Mutation(() => Boolean, { name: 'assignSubjectToBatch' })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher')
  async assignSubjectToBatch(
    @Args('data') data: AssignSubjectToBatchInput,
    @Context('req') req: RequestWithUser,
  ): Promise<boolean> {
    return this.service.assignToBatch(
      'subject',
      data.batch_id,
      Number(data.subject_id),
      data.academic_year,
      req.user,
      data.assignAllContents,
    );
  }

  @Mutation(() => Boolean, { name: 'assignTopicToUser' })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher')
  async assignTopicToUser(
    @Args('data') data: AssignTopicToUserInput,
    @Context('req') req: RequestWithUser,
  ): Promise<boolean> {
    return this.service.assignToUser(
      'topic',
      data.user_id,
      data.topic_id,
      req.user,
    );
  }

  @Mutation(() => Boolean, { name: 'assignTopicToBatch' })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher')
  async assignTopicToBatch(
    @Args('data') data: AssignTopicToBatchInput,
    @Context('req') req: RequestWithUser,
  ): Promise<boolean> {
    return this.service.assignToBatch(
      'topic',
      data.batch_id,
      Number(data.topic_id),
      data.academic_year,
      req.user,
    );
  }

  @Mutation(() => Boolean, { name: 'assignSubTopicToUser' })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher')
  async assignSubTopicToUser(
    @Args('data') data: AssignSubTopicToUserInput,
    @Context('req') req: RequestWithUser,
  ): Promise<boolean> {
    return this.service.assignToUser(
      'sub-topic',
      data.user_id,
      data.sub_topic_id,
      req.user,
    );
  }

  @Mutation(() => Boolean, { name: 'assignSubTopicToBatch' })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher')
  async assignSubTopicToBatch(
    @Args('data') data: AssignSubTopicToBatchInput,
    @Context('req') req: RequestWithUser,
  ): Promise<boolean> {
    return this.service.assignToBatch(
      'sub-topic',
      data.batch_id,
      Number(data.sub_topic_id),
      data.academic_year,
      req.user,
    );
  }

  @Mutation(() => Boolean, { name: 'assignDeepTopicToUser' })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher')
  async assignDeepTopicToUser(
    @Args('user_id') userId: string,
    @Args('deep_topic_id') deepTopicId: number,
    @Context('req') req: RequestWithUser,
  ): Promise<boolean> {
    return this.service.assignToUser(
      'deep-topic',
      userId,
      deepTopicId,
      req.user,
    );
  }

  @Mutation(() => Boolean, { name: 'assignDeepTopicToBatch' })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher')
  async assignDeepTopicToBatch(
    @Args('data') data: AssignDeepTopicToBatchInput,
    @Context('req') req: RequestWithUser,
  ): Promise<boolean> {
    return this.service.assignToBatch(
      'deep-topic',
      data.batch_id,
      Number(data.deep_topic_id),
      data.academic_year,
      req.user,
    );
  }

  @Mutation(() => Boolean, { name: 'assignTopicSubTopicDeepTopicToUser' })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher')
  async assignTopicSubTopicDeepTopicToUser(
    @Args('data') data: AssignTopicSubTopicDeepTopicToUserInput,
    @Context('req') req: RequestWithUser,
  ): Promise<boolean> {
    return this.service.assignTopicWithContents(
      data.user_id,
      data.topic_id,
      req.user,
    );
  }

  @Mutation(() => Boolean, { name: 'unAssignClassToUser' })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher')
  async unAssignClassToUser(
    @Args('data') data: UnassignClassToUserInput,
    @Context('req') req: RequestWithUser,
  ): Promise<boolean> {
    return this.service.unassignFromUser(
      'class',
      data.user_id,
      data.class_id,
      req.user,
    );
  }

  @Mutation(() => [String], { name: 'unAssignClassToBatch' })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher')
  async unAssignClassToBatch(
    @Args('data') data: UnassignClassToBatchInput,
    @Context('req') req: RequestWithUser,
  ): Promise<string[]> {
    return this.service.unassignFromBatch(
      'class',
      data.batch_id,
      data.class_id,
      data.academic_year,
      req.user,
    );
  }

  @Mutation(() => Boolean, { name: 'unAssignSubjectToUser' })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher')
  async unAssignSubjectToUser(
    @Args('data') data: UnassignSubjectToUserInput,
    @Context('req') req: RequestWithUser,
  ): Promise<boolean> {
    return this.service.unassignFromUser(
      'subject',
      data.user_id,
      data.subject_id,
      req.user,
    );
  }

  @Mutation(() => Boolean, { name: 'unAssignSubjectToBatch' })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher')
  async unAssignSubjectToBatch(
    @Args('data') data: UnassignSubjectToBatchInput,
    @Context('req') req: RequestWithUser,
  ): Promise<boolean> {
    return !!(await this.service.unassignFromBatch(
      'subject',
      data.batch_id,
      data.subject_id,
      data.academic_year,
      req.user,
    ));
  }

  @Mutation(() => Boolean, { name: 'unAssignTopicToUser' })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher')
  async unAssignTopicToUser(
    @Args('data') data: UnassignTopicToUserInput,
    @Context('req') req: RequestWithUser,
  ): Promise<boolean> {
    return this.service.unassignFromUser(
      'topic',
      data.user_id,
      data.topic_id,
      req.user,
    );
  }

  @Mutation(() => Boolean, { name: 'unAssignTopicToBatch' })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher')
  async unAssignTopicToBatch(
    @Args('data') data: UnassignTopicToBatchInput,
    @Context('req') req: RequestWithUser,
  ): Promise<boolean> {
    return !!(await this.service.unassignFromBatch(
      'topic',
      data.batch_id,
      data.topic_id,
      data.academic_year,
      req.user,
    ));
  }

  @Mutation(() => Boolean, { name: 'unAssignSubTopicToUser' })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher')
  async unAssignSubTopicToUser(
    @Args('data') data: UnassignSubTopicToUserInput,
    @Context('req') req: RequestWithUser,
  ): Promise<boolean> {
    return this.service.unassignFromUser(
      'sub-topic',
      data.user_id,
      data.sub_topic_id,
      req.user,
    );
  }

  @Mutation(() => Boolean, { name: 'unAssignSubTopicToBatch' })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher')
  async unAssignSubTopicToBatch(
    @Args('data') data: UnassignSubTopicToBatchInput,
    @Context('req') req: RequestWithUser,
  ): Promise<boolean> {
    return !!(await this.service.unassignFromBatch(
      'sub-topic',
      data.batch_id,
      data.sub_topic_id,
      data.academic_year,
      req.user,
    ));
  }

  @Mutation(() => Boolean, { name: 'unAssignDeepTopicToUser' })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher')
  async unAssignDeepTopicToUser(
    @Args('data') data: UnassignDeepTopicToUserInput,
    @Context('req') req: RequestWithUser,
  ): Promise<boolean> {
    return this.service.unassignFromUser(
      'deep-topic',
      data.user_id,
      data.deep_topic_id,
      req.user,
    );
  }

  @Mutation(() => Boolean, { name: 'unAssignDeepTopicToBatch' })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher')
  async unAssignDeepTopicToBatch(
    @Args('data') data: UnassignDeepTopicToBatchInput,
    @Context('req') req: RequestWithUser,
  ): Promise<boolean> {
    return !!(await this.service.unassignFromBatch(
      'deep-topic',
      data.batch_id,
      data.deep_topic_id,
      data.academic_year,
      req.user,
    ));
  }

  @Query(() => [CloudSubject], { name: 'getSubjectsByUserEnrolledClasses' })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher', 'student')
  async getSubjectsByUserEnrolledClasses(
    @Args('userId') userId: string,
    @Context('req') req: RequestWithUser,
  ): Promise<CloudSubject[]> {
    return this.portal.getSubjectsOfUserClasses(userId, req.user);
  }

  @Query(() => [CloudSubject], { name: 'getAllSubjectsByClassId' })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher', 'student')
  async getAllSubjectsByClassId(
    @Args() args: GetSubjectsByClassIdArgs,
    @Context('req') req: RequestWithUser,
  ): Promise<CloudSubject[]> {
    return (await this.portal.getAllSubjects(req.user)).filter(
      (s) => s.class_id === args.class_id,
    );
  }

  @Query(() => [CloudTopic], { name: 'getAllTopics' })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher', 'student')
  async getAllTopics(
    @Context('req') req: RequestWithUser,
  ): Promise<CloudTopic[]> {
    return this.portal.getAllTopics(req.user);
  }

  @Query(() => [CloudSubTopic], { name: 'getAllSubTopics' })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher', 'student')
  async getAllSubTopics(
    @Context('req') req: RequestWithUser,
  ): Promise<CloudSubTopic[]> {
    return this.portal.getAllSubTopics(req.user);
  }

  @Query(() => [CloudDeepTopic], { name: 'getAllDeepTopics' })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher', 'student')
  async getAllDeepTopics(
    @Context('req') req: RequestWithUser,
  ): Promise<CloudDeepTopic[]> {
    return this.portal.getAllDeepTopics(req.user);
  }

  @Query(() => [UserClassEnrollment], { name: 'getUserEnrollments' })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher', 'student')
  async getUserEnrollments(
    @Args('user_id') userId: string,
    @Context('req') req: RequestWithUser,
  ): Promise<UserClassEnrollment[]> {
    return this.service.getUserEnrollments(userId, req.user);
  }

  @Mutation(() => PromoteBatchResult, { name: 'promoteBatch' })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  async promoteBatch(
    @Args('input') input: PromoteBatchInput,
    @Context('req') req: RequestWithUser,
  ): Promise<PromoteBatchResult> {
    return this.service.promoteBatch(input, req.user);
  }

  @Query(() => [User], { name: 'getEnrolledUsersByClassId' })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher')
  async getEnrolledUsersByClassId(
    @Args() args: GetEnrolledUsersByClassIdArgs,
    @Context('req') req: RequestWithUser,
  ): Promise<User[]> {
    return this.service.getEnrolledUsers('class', args.class_id, req.user);
  }

  @Query(() => [BatchInfoType], { name: 'getBatchesEnrolledForClass' })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher')
  async getBatchesEnrolledForClass(
    @Args('classId') classId: number,
    @Args('academicYears', { type: () => [String], nullable: true })
    academicYears: string[],
    @Context('req') req: RequestWithUser,
  ): Promise<BatchInfoType[]> {
    return this.service.getBatchesEnrolledFor(
      'class',
      classId,
      academicYears,
      req.user,
    );
  }

  @Query(() => [User], { name: 'getEnrolledUsersBySubjectId' })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher')
  async getEnrolledUsersBySubjectId(
    @Args() args: GetEnrolledUsersBySubjectIdArgs,
    @Context('req') req: RequestWithUser,
  ): Promise<User[]> {
    return this.service.getEnrolledUsers('subject', args.subject_id, req.user);
  }

  @Query(() => [BatchInfoType], { name: 'getBatchesEnrolledForSubject' })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher')
  async getBatchesEnrolledForSubject(
    @Args('subjectId') subjectId: number,
    @Args('academicYears', { type: () => [String], nullable: true })
    academicYears: string[],
    @Context('req') req: RequestWithUser,
  ): Promise<BatchInfoType[]> {
    return this.service.getBatchesEnrolledFor(
      'subject',
      subjectId,
      academicYears,
      req.user,
    );
  }

  @Query(() => [User], { name: 'getEnrolledUsersByTopicId' })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher')
  async getEnrolledUsersByTopicId(
    @Args() args: GetEnrolledUsersByTopicIdArgs,
    @Context('req') req: RequestWithUser,
  ): Promise<User[]> {
    return this.service.getEnrolledUsers('topic', args.topic_id, req.user);
  }

  @Query(() => [BatchInfoType], { name: 'getBatchesEnrolledForTopic' })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher')
  async getBatchesEnrolledForTopic(
    @Args('topicId') topicId: number,
    @Args('academicYears', { type: () => [String], nullable: true })
    academicYears: string[],
    @Context('req') req: RequestWithUser,
  ): Promise<BatchInfoType[]> {
    return this.service.getBatchesEnrolledFor(
      'topic',
      topicId,
      academicYears,
      req.user,
    );
  }

  @Query(() => [User], { name: 'getEnrolledUsersBySubTopicId' })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher')
  async getEnrolledUsersBySubTopicId(
    @Args() args: GetEnrolledUsersBySubTopicIdArgs,
    @Context('req') req: RequestWithUser,
  ): Promise<User[]> {
    return this.service.getEnrolledUsers(
      'sub-topic',
      args.sub_topic_id,
      req.user,
    );
  }

  @Query(() => [BatchInfoType], { name: 'getBatchesEnrolledForSubTopic' })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher')
  async getBatchesEnrolledForSubTopic(
    @Args('subTopicId') subTopicId: number,
    @Args('academicYears', { type: () => [String], nullable: true })
    academicYears: string[],
    @Context('req') req: RequestWithUser,
  ): Promise<BatchInfoType[]> {
    return this.service.getBatchesEnrolledFor(
      'sub-topic',
      subTopicId,
      academicYears,
      req.user,
    );
  }

  @Query(() => [User], { name: 'getEnrolledUsersByDeepTopicId' })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher')
  async getEnrolledUsersByDeepTopicId(
    @Args() args: GetEnrolledUsersByDeepTopicIdArgs,
    @Context('req') req: RequestWithUser,
  ): Promise<User[]> {
    return this.service.getEnrolledUsers(
      'deep-topic',
      args.deep_topic_id,
      req.user,
    );
  }

  @Query(() => [BatchInfoType], { name: 'getBatchesEnrolledForDeepTopic' })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher')
  async getBatchesEnrolledForDeepTopic(
    @Args('deepTopicId') deepTopicId: number,
    @Args('academicYears', { type: () => [String], nullable: true })
    academicYears: string[],
    @Context('req') req: RequestWithUser,
  ): Promise<BatchInfoType[]> {
    return this.service.getBatchesEnrolledFor(
      'deep-topic',
      deepTopicId,
      academicYears,
      req.user,
    );
  }

  @Query(() => Batch, { name: 'getBatchById' })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher')
  async getBatchById(
    @Args('id') id: string,
    @Context('req') req: RequestWithUser,
  ): Promise<Batch> {
    return this.service.getBatch(id, req.user);
  }

  @Query(() => [BatchUserType], { name: 'getBatchUsers' })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher')
  async getBatchUsers(
    @Args('batchId') batchId: string,
    @Args('academicYears', { type: () => [String], nullable: true })
    academicYears: string[],
    @Context('req') req: RequestWithUser,
  ): Promise<BatchUserType[]> {
    return this.service.getBatchUsers(batchId, academicYears, req.user);
  }

  @Query(() => LocalPaginatedStudentsResponse, { name: 'localStudents' })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher')
  async localStudents(
    @Args('filters', { type: () => LocalStudentFiltersInput, nullable: true })
    filters: LocalStudentFiltersInput,
    @Context('req') req: RequestWithUser,
  ): Promise<LocalPaginatedStudentsResponse> {
    return this.service.getStudents(
      filters ?? new LocalStudentFiltersInput(),
      req.user,
    );
  }

  @Query(() => LocalStudentResponseDto, { name: 'localStudent' })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher')
  async localStudent(
    @Args('userId') userId: string,
    @Context('req') req: RequestWithUser,
  ): Promise<LocalStudentResponseDto> {
    return this.service.getStudent(userId, req.user);
  }

  @Query(() => LocalStudentAnalyticsResponse, { name: 'localStudentAnalysis' })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher', 'student')
  async localStudentAnalysis(
    @Args('userId') userId: string,
    @Context('req') req: RequestWithUser,
  ): Promise<LocalStudentAnalyticsResponse> {
    return this.service.getStudentAnalysis(userId, req.user);
  }
}
