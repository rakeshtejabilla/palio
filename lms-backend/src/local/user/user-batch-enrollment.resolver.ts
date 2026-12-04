import {
  Resolver,
  Mutation,
  Query,
  Args,
  Context,
  ResolveField,
  Parent,
} from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { UserBatchEnrollmentService } from './user-batch-enrollment.service';
import { LocalUserBatchEnrollment } from '../../database/entities/local/user-batch-enrollment.entity';
import { User } from '../../database/entities/local/user.entity';
import { Batch } from '../../database/entities/local/batch.entity';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/guards/roles.decorator';
import { AuthenticatedUser } from '../../common/types';
import {
  UpdateUserBatchEnrollmentInput,
  BatchEnrollmentFilterInput,
} from './dto/user-batch-enrollment.input';

@Resolver(() => LocalUserBatchEnrollment)
export class UserBatchEnrollmentResolver {
  constructor(private readonly enrollmentService: UserBatchEnrollmentService) {}

  @Mutation(() => LocalUserBatchEnrollment)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher')
  async updateUserBatchEnrollment(
    @Args('id') id: string,
    @Args('input') input: UpdateUserBatchEnrollmentInput,
    @Context('req') req: { user: AuthenticatedUser },
  ): Promise<LocalUserBatchEnrollment> {
    return this.enrollmentService.updateEnrollment(id, input, req.user);
  }

  @Query(() => [LocalUserBatchEnrollment])
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher')
  async getUserBatchEnrollments(
    @Args('filter', { nullable: true }) filter: BatchEnrollmentFilterInput,
    @Context('req') req: { user: AuthenticatedUser },
  ): Promise<LocalUserBatchEnrollment[]> {
    return this.enrollmentService.getEnrollments(filter || {}, req.user);
  }

  @Query(() => [LocalUserBatchEnrollment])
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher', 'student')
  async getUserEnrollmentHistory(
    @Args('userId') userId: string,
    @Context('req') req: { user: AuthenticatedUser },
  ): Promise<LocalUserBatchEnrollment[]> {
    // Students can only view their own history
    if (req.user.role === 'student' && req.user.id.toString() !== userId) {
      throw new Error('Students can only view their own enrollment history');
    }
    return this.enrollmentService.getUserEnrollmentHistory(userId);
  }

  @Mutation(() => Boolean)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  async deleteUserBatchEnrollment(
    @Args('id') id: string,
    @Context('req') req: { user: AuthenticatedUser },
  ): Promise<boolean> {
    return this.enrollmentService.deleteEnrollment(id, req.user);
  }
}

// Add resolver for Batch to get active students
@Resolver(() => Batch)
export class BatchEnrollmentResolver {
  constructor(private readonly enrollmentService: UserBatchEnrollmentService) {}

  @ResolveField(() => [User])
  async activeStudents(@Parent() batch: Batch): Promise<User[]> {
    return this.enrollmentService.getActiveStudentsInBatch(batch.id);
  }

  @ResolveField(() => [LocalUserBatchEnrollment])
  async enrollments(
    @Parent() batch: Batch,
  ): Promise<LocalUserBatchEnrollment[]> {
    return this.enrollmentService.getEnrollments(
      { batch_id: batch.id },
      { role: 'admin' } as AuthenticatedUser, // Admin context for field resolution
    );
  }
}

// Add resolver for User to get enrollments
@Resolver(() => User)
export class UserEnrollmentResolver {
  constructor(private readonly enrollmentService: UserBatchEnrollmentService) {}

  @ResolveField(() => [LocalUserBatchEnrollment])
  async batchEnrollments(
    @Parent() user: User,
  ): Promise<LocalUserBatchEnrollment[]> {
    return this.enrollmentService.getUserEnrollmentHistory(user.id);
  }

  @ResolveField(() => [LocalUserBatchEnrollment])
  async activeBatchEnrollments(
    @Parent() user: User,
  ): Promise<LocalUserBatchEnrollment[]> {
    return this.enrollmentService.getEnrollments(
      { user_id: user.id, status: 'active' },
      { role: 'admin' } as AuthenticatedUser, // Admin context for field resolution
    );
  }
}
