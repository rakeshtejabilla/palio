import { Resolver, Query, Mutation, Args, Int, Context } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/guards/roles.decorator';
import { CloudResolver } from '../../common/decorators/resolver-type.decorator';
import { NetworkAccess, NetworkMode } from '../../common/guards/network.guard';
import { CloudPortalService } from './cloud-portal.service';
import { AuthService as CloudAuthService } from '../auth/auth.service';
import { LoginResponse } from '../../common/dto/login-response.dto';
import { CloudClass } from '../../database/entities/cloud/class.entity';
import { CloudSubject } from '../../database/entities/cloud/subject.entity';
import { CloudTopic } from '../../database/entities/cloud/topic.entity';
import { CloudSubTopic } from '../../database/entities/cloud/sub-topic.entity';
import { CloudDeepTopic } from '../../database/entities/cloud/deep-topic.entity';
import { CloudPracticeQuestion } from '../../database/entities/cloud/practice-question.entity';
import { Batch as CloudBatch } from '../../database/entities/cloud/batch.entity';
import { UserDeepTopicSummary as CloudUserDeepTopicSummary } from '../../database/entities/cloud/user-deep-topic-summary.entity';
import { E_Verdict } from '../../local/user-question-stats/enums/verdict.enum';
import { SubmitAnswerInputData } from '../../local/user-question-stats/dto/submit-answer-input-data.input';
import { SubmitAnswersResponse } from '../../local/user-question-stats/dto/submit-answers-response.dto';
import { CreateStudentInput } from '../../local/user/dto/create-student.input';
import { CreateTeacherInput } from '../../local/user/dto/create-teacher.input';
import { LocalUsersResponse } from '../../local/user/dto/local-users-response.dto';
import { CreateStudentsResult } from '../../local/user/dto/create-students-result.dto';
import { User as CloudUser } from '../../database/entities/cloud/user.entity';
import { LocalAcademicYearDto } from '../../local/batch/types/academic-year.dto';
import { ObjectType, Field } from '@nestjs/graphql';

@ObjectType()
class CloudTeacherResult {
  @Field(() => CloudUser)
  user: CloudUser;

  @Field()
  message: string;
}

/**
 * CloudPortalResolver - Loaded ONLY when IS_LOCAL_SERVER=false (Cloud-only multi-tenant mode).
 * Exposes student/teacher/admin learning, quiz, batch, and user management queries directly
 * against palio_cloud so schools can run 100% online without needing a separate local container.
 */
@Resolver()
@CloudResolver()
export class CloudPortalResolver {
  constructor(
    private readonly portalService: CloudPortalService,
    private readonly cloudAuthService: CloudAuthService,
  ) {}

  @Mutation(() => LoginResponse, { name: 'localLogin' })
  @NetworkAccess(NetworkMode.ONLINE)
  async localLoginAlias(
    @Args('email') email: string,
    @Args('password') password: string,
  ): Promise<LoginResponse> {
    return this.cloudAuthService.login(email, password);
  }

  @Query(() => [CloudClass], { name: 'getAllClasses' })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher', 'student')
  async getAllClasses(@Context('req') req: any): Promise<CloudClass[]> {
    return this.portalService.getAllClasses(req.user);
  }

  @Query(() => [CloudSubject], { name: 'getAllSubjects' })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher', 'student')
  async getAllSubjects(@Context('req') req: any): Promise<CloudSubject[]> {
    return this.portalService.getAllSubjects(req.user);
  }

  @Query(() => [CloudTopic], { name: 'getAllTopicsBySubjectId' })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher', 'student')
  async getAllTopicsBySubjectId(
    @Args('subject_id', { type: () => Int }) subjectId: number,
  ): Promise<CloudTopic[]> {
    return this.portalService.getAllTopicsBySubjectId(subjectId);
  }

  @Query(() => [CloudSubTopic], { name: 'getAllSubTopicsByTopicID' })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher', 'student')
  async getAllSubTopicsByTopicID(
    @Args('topic_id', { type: () => Int }) topicId: number,
  ): Promise<CloudSubTopic[]> {
    return this.portalService.getAllSubTopicsByTopicId(topicId);
  }

  @Query(() => [CloudDeepTopic], { name: 'getAllDeepTopicsBySubTopicId' })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher', 'student')
  async getAllDeepTopicsBySubTopicId(
    @Args('sub_topic_id', { type: () => Int }) subTopicId: number,
  ): Promise<CloudDeepTopic[]> {
    return this.portalService.getAllDeepTopicsBySubTopicId(subTopicId);
  }

  @Query(() => [CloudPracticeQuestion], { name: 'getPracticeQuestion' })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher', 'student')
  async getPracticeQuestion(
    @Args('deep_topic_id', { type: () => Int }) deepTopicId: number,
  ): Promise<CloudPracticeQuestion[]> {
    return this.portalService.getPracticeQuestions(deepTopicId);
  }

  @Mutation(() => SubmitAnswersResponse, { name: 'submitAnswers' })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('student', 'admin', 'teacher')
  async submitAnswers(
    @Args('verdict', { type: () => E_Verdict }) verdict: E_Verdict,
    @Args('inputData', { type: () => [SubmitAnswerInputData] })
    inputData: SubmitAnswerInputData[],
    @Context('req') req: any,
  ): Promise<SubmitAnswersResponse> {
    return this.portalService.submitAnswers(verdict, inputData, req.user);
  }

  @Query(() => [CloudUserDeepTopicSummary], { name: 'getUserDeepTopicSummaries' })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('student', 'admin', 'teacher')
  async getUserDeepTopicSummaries(
    @Context('req') req: any,
    @Args('userId', { nullable: true }) userId?: string,
  ): Promise<CloudUserDeepTopicSummary[]> {
    return this.portalService.getUserDeepTopicSummaries(req.user, userId);
  }

  @Query(() => [CloudBatch], { name: 'getBatches' })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher')
  async getBatches(@Context('req') req: any): Promise<CloudBatch[]> {
    return this.portalService.getAllBatches(req.user.school_id);
  }

  @Query(() => [CloudBatch], { name: 'getAllBatches' })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher')
  async getAllBatches(@Context('req') req: any): Promise<CloudBatch[]> {
    return this.portalService.getAllBatches(req.user.school_id);
  }

  @Mutation(() => CloudBatch, { name: 'createBatch' })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  async createBatch(
    @Args('name') name: string,
    @Context('req') req: any,
  ): Promise<CloudBatch> {
    return this.portalService.createBatch(name, req.user.school_id);
  }

  @Mutation(() => CloudBatch, { name: 'updateBatch' })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  async updateBatch(
    @Args('id') id: string,
    @Args('name', { nullable: true }) name: string,
    @Context('req') req: any,
  ): Promise<CloudBatch> {
    return this.portalService.updateBatch(id, name, req.user.school_id);
  }

  @Mutation(() => Boolean, { name: 'deleteBatch' })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  async deleteBatch(
    @Args('id') id: string,
    @Context('req') req: any,
  ): Promise<boolean> {
    return this.portalService.deleteBatch(id, req.user.school_id);
  }

  @Query(() => [LocalAcademicYearDto], { name: 'getAllAcademicYears' })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher')
  async getAllAcademicYears(
    @Args('batchIds', { type: () => [String], nullable: true })
    batchIds: string[],
    @Context('req') req: any,
  ): Promise<LocalAcademicYearDto[]> {
    return this.portalService.getAllAcademicYears(batchIds, req.user.school_id);
  }

  @Query(() => [String], { name: 'getBatchAcademicYears' })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher')
  async getBatchAcademicYears(
    @Args('batchId') batchId: string,
    @Context('req') req: any,
  ): Promise<string[]> {
    return this.portalService.getBatchAcademicYears(batchId, req.user.school_id);
  }

  @Query(() => [LocalUsersResponse], { name: 'getUsersByRole' })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher')
  async getUsersByRole(
    @Args('role') role: string,
    @Context('req') req: any,
  ): Promise<LocalUsersResponse[]> {
    return this.portalService.getUsersByRole(req.user.school_id, role);
  }

  @Mutation(() => CloudTeacherResult, { name: 'createTeacher' })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  async createTeacher(
    @Args('input') input: CreateTeacherInput,
    @Context('req') req: any,
  ): Promise<CloudTeacherResult> {
    return this.portalService.createTeacher(input, req.user);
  }

  @Mutation(() => CreateStudentsResult, { name: 'createStudents' })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher')
  async createStudents(
    @Args('inputs', { type: () => [CreateStudentInput] })
    inputs: CreateStudentInput[],
    @Context('req') req: any,
  ): Promise<CreateStudentsResult> {
    return this.portalService.createStudents(inputs, req.user);
  }
}
