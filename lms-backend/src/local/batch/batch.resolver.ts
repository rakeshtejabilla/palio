import { UseGuards } from '@nestjs/common';
import { Resolver, Query, Mutation, Args, Context } from '@nestjs/graphql';
import { BatchService } from './batch.service';
import { Batch } from '../../database/entities/local/batch.entity';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/guards/roles.decorator';
import { AuthenticatedUser } from '../../common/types';
import { BatchUserType } from './types/batch-user.type';
import { BatchInfoType } from './types/batch-info.type';
import { LocalAcademicYearDto } from './types/academic-year.dto';
import { PromoteBatchInput, PromoteBatchResult } from './types/promote-batch.type';

@Resolver(() => Batch)
export class BatchResolver {
  constructor(private readonly batchService: BatchService) {}

  @Query(() => [Batch])
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher')
  async getBatches(@Context('req') req: { user: AuthenticatedUser }) {
    return this.batchService.findAll(req.user);
  }

  @Query(() => Batch, { nullable: true })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher')
  async getBatchById(
    @Args('id') id: string,
    @Context('req') req: { user: AuthenticatedUser },
  ) {
    return this.batchService.findById(id, req.user);
  }

  @Mutation(() => Batch)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  async createBatch(
    @Args('name') name: string,
    @Context('req') req: { user: AuthenticatedUser },
  ) {
    return this.batchService.createBatch(
      {
        name,
      },
      req.user,
    );
  }

  @Mutation(() => Batch)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  async updateBatch(
    @Args('id') id: string,
    @Args('name', { nullable: true }) name: string,
    @Context('req') req: { user: AuthenticatedUser },
  ) {
    return this.batchService.updateBatch(id, { name }, req.user);
  }

  @Mutation(() => Boolean)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  async deleteBatch(
    @Args('id') id: string,
    @Context('req') req: { user: AuthenticatedUser },
  ) {
    return this.batchService.deleteBatch(id, req.user);
  }

  @Mutation(() => PromoteBatchResult)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  async promoteBatch(
    @Args('input') input: PromoteBatchInput,
    @Context('req') req: { user: AuthenticatedUser },
  ): Promise<PromoteBatchResult> {
    return this.batchService.promoteBatch(input, req.user);
  }

  @Query(() => [String], { name: 'getBatchAcademicYears' })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher')
  async getBatchAcademicYears(
    @Args('batchId') batchId: string,
    @Context('req') req: { user: AuthenticatedUser },
  ): Promise<string[]> {
    return this.batchService.getBatchAcademicYears(batchId, req.user);
  }

  @Query(() => [LocalAcademicYearDto], { name: 'getAllAcademicYears' })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher')
  async getAllAcademicYears(
    @Args('batchIds', { type: () => [String], nullable: true })
    batchIds: string[],
    @Context('req') req: { user: AuthenticatedUser },
  ): Promise<LocalAcademicYearDto[]> {
    return this.batchService.getAllAcademicYears(batchIds, req.user);
  }

  @Query(() => [BatchUserType], { name: 'getBatchUsers' })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher')
  async getBatchUsers(
    @Args('batchId') batchId: string,
    @Args('academicYears', { type: () => [String], nullable: true })
    academicYears: string[],
    @Context('req') req: { user: AuthenticatedUser },
  ) {
    return this.batchService.getBatchUsers(batchId, academicYears, req.user);
  }

  @Query(() => [BatchInfoType], { name: 'getBatchesEnrolledForClass' })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher')
  async getBatchesEnrolledForClass(
    @Args('classId') classId: number,
    @Args('academicYears', { type: () => [String], nullable: true })
    academicYears: string[],
    @Context('req') req: { user: AuthenticatedUser },
  ) {
    return this.batchService.getBatchesEnrolledForClass(
      classId,
      academicYears,
      req.user,
    );
  }

  @Query(() => [BatchInfoType], { name: 'getBatchesEnrolledForSubject' })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher')
  async getBatchesEnrolledForSubject(
    @Args('subjectId') subjectId: number,
    @Args('academicYears', { type: () => [String], nullable: true })
    academicYears: string[],
    @Context('req') req: { user: AuthenticatedUser },
  ) {
    return this.batchService.getBatchesEnrolledForSubject(
      subjectId,
      academicYears,
      req.user,
    );
  }

  @Query(() => [BatchInfoType], { name: 'getBatchesEnrolledForTopic' })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher')
  async getBatchesEnrolledForTopic(
    @Args('topicId') topicId: number,
    @Args('academicYears', { type: () => [String], nullable: true })
    academicYears: string[],
    @Context('req') req: { user: AuthenticatedUser },
  ) {
    return this.batchService.getBatchesEnrolledForTopic(
      topicId,
      academicYears,
      req.user,
    );
  }

  @Query(() => [BatchInfoType], { name: 'getBatchesEnrolledForSubTopic' })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher')
  async getBatchesEnrolledForSubTopic(
    @Args('subTopicId') subTopicId: number,
    @Args('academicYears', { type: () => [String], nullable: true })
    academicYears: string[],
    @Context('req') req: { user: AuthenticatedUser },
  ) {
    return this.batchService.getBatchesEnrolledForSubTopic(
      subTopicId,
      academicYears,
      req.user,
    );
  }

  @Query(() => [BatchInfoType], { name: 'getBatchesEnrolledForDeepTopic' })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher')
  async getBatchesEnrolledForDeepTopic(
    @Args('deepTopicId') deepTopicId: number,
    @Args('academicYears', { type: () => [String], nullable: true })
    academicYears: string[],
    @Context('req') req: { user: AuthenticatedUser },
  ) {
    return this.batchService.getBatchesEnrolledForDeepTopic(
      deepTopicId,
      academicYears,
      req.user,
    );
  }
}
