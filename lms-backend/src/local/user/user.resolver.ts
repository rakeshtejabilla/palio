import {
  Resolver,
  Mutation,
  Args,
  Query,
  Context,
  ResolveField,
  Parent,
  Int,
} from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { UserService } from './user.service';
import { User } from '../../database/entities/local/user.entity';
import { Batch } from '../../database/entities/local/batch.entity';
import { JwtAuthGuard } from '../../local/auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../local/auth/guards/roles.guard';
import { Roles } from '../../local/auth/guards/roles.decorator';
import { CreateTeacherInput } from './dto/create-teacher.input';
import { CreateTeacherResponse } from './dto/create-teacher-response.dto';
import { CreateStudentInput } from './dto/create-student.input';
import { CreateStudentsResult } from './dto/create-students-result.dto';
import { LocalUsersResponse } from './dto/local-users-response.dto';
import { UpdateUserDto } from './dto/update-user.input';
import { UserBatchEnrollmentService } from './user-batch-enrollment.service';
import { AuthenticatedUser } from '../../common/types';

@Resolver(() => User)
export class UserResolver {
  constructor(
    private service: UserService,
    private userBatchEnrollmentService: UserBatchEnrollmentService,
  ) {}

  @Mutation(() => CreateTeacherResponse)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  async createTeacher(
    @Args('input') input: CreateTeacherInput,
    @Context('req') req: { user: AuthenticatedUser },
  ) {
    return this.service.createTeacher(input, req.user);
  }

  @Mutation(() => CreateStudentsResult)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher')
  async createStudents(
    @Args('inputs', { type: () => [CreateStudentInput] })
    inputs: CreateStudentInput[],
    @Context('req') req: { user: AuthenticatedUser },
  ): Promise<CreateStudentsResult> {
    const result = await this.service.createStudents(inputs, req.user);

    // Log results for monitoring (optional)
    if (result.failures.length > 0) {
      console.log(
        `Created ${result.successCount} students successfully, ${result.failureCount} failed`,
      );
    }

    return result;
  }

  @Mutation(() => Boolean)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  async assignStudentCurriculum(
    @Args('user_id') user_id: string,
    @Args('class_ids', { type: () => [Int] }) class_ids: number[],
    @Args('subject_ids', { type: () => [Int] }) subject_ids: number[],
    @Context('req') req: { user: AuthenticatedUser },
  ): Promise<boolean> {
    return this.service.assignStudentCurriculum(user_id, class_ids, subject_ids, req.user);
  }

  @Mutation(() => Boolean)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  async assignTeacherCurriculum(
    @Args('user_id') user_id: string,
    @Args('class_ids', { type: () => [Int] }) class_ids: number[],
    @Args('subject_ids', { type: () => [Int] }) subject_ids: number[],
    @Context('req') req: { user: AuthenticatedUser },
  ): Promise<boolean> {
    return this.service.assignTeacherCurriculum(
      user_id,
      class_ids,
      subject_ids,
      req.user,
    );
  }

  @Mutation(() => Boolean)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  async updateUser(
    @Args('user_id') user_id: string,
    @Args('updateUserDto', { nullable: true }) updateUserDto?: UpdateUserDto,
    @Context('req') req?: { user: AuthenticatedUser },
  ): Promise<boolean> {
    return this.service.updateUser(user_id, updateUserDto, req.user);
  }

  @Mutation(() => Boolean)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  async softDeleteUser(
    @Args('user_id') user_id: string,
    @Context('req') req: { user: AuthenticatedUser },
  ): Promise<boolean> {
    return this.service.softDeleteUser(user_id, req.user);
  }

  /** Returns how many users were deleted */
  @Mutation(() => Int, { name: 'softDeleteUsers' })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  async softDeleteUsers(
    @Args('user_ids', { type: () => [String] }) userIds: string[],
    @Context('req') req: { user: AuthenticatedUser },
  ): Promise<number> {
    return this.service.softDeleteUsers(userIds, req.user);
  }

  @Mutation(() => Boolean)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  async removeUser(
    @Args('user_id') user_id: string,
    @Context('req') req: { user: AuthenticatedUser },
  ): Promise<boolean> {
    return this.service.softDeleteUser(user_id, req.user);
  }

  @Query(() => [LocalUsersResponse], { name: 'localUsers' })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher')
  async users(
    @Context('req') req: { user: AuthenticatedUser },
    @Args('role', { type: () => String, nullable: true }) role?: string,
  ): Promise<LocalUsersResponse[]> {
    return this.service.findAllSimplified(req.user, role);
  }

  @ResolveField('batch', () => Batch, { nullable: true })
  async batch(@Parent() user: User): Promise<Batch | null> {
    // Get the user's active enrollment and return the batch
    const enrollment =
      await this.userBatchEnrollmentService.getCurrentActiveEnrollment(user.id);
    return enrollment?.batch || null;
  }
}
