import { Resolver, Mutation, Query, Args, Int, Context } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Roles } from '../auth/guards/roles.decorator';
import { RolesGuard } from '../auth/guards/roles.guard';
import { CloudSyncService } from './cloud-sync.service';
import {
  SyncPushResponse,
  PullSchoolResponse,
  PullUsersResponse,
  PullDeepTopicSummaryResponse,
  PullCurriculumResponse,
  PullBatchesResponse,
  PullUserBatchEnrollmentsResponse,
  PullUserClassEnrollmentsResponse,
  PullUserQuestionStatsResponse,
  PulledRecordInput,
  PushUserRecord,
  PushBatchRecord,
  PushUserBatchEnrollmentRecord,
  PushUserClassEnrollmentRecord,
  PushUserQuestionStatRecord,
} from './dto/sync.inputs';
import { LLMQueueTriggerService } from '../llm/llm-queue-trigger.service';
import { CloudResolver } from '../../common/decorators/resolver-type.decorator';
import { NetworkAccess, NetworkMode } from '../../common/guards/network.guard';
import { ObjectType, Field } from '@nestjs/graphql';

@ObjectType()
class PushQuestionStatsAndTriggerResponse {
  @Field()
  success: boolean;

  @Field(() => Int)
  processedCount: number;

  @Field(() => Int)
  failedCount: number;

  @Field(() => [String])
  errors: string[];

  @Field({ nullable: true })
  llmTriggered?: boolean;

  @Field(() => Int, { nullable: true })
  llmJobsQueued?: number;
}

@Resolver()
@CloudResolver()
export class CloudSyncResolver {
  constructor(
    private readonly syncService: CloudSyncService,
    private readonly llmTrigger: LLMQueueTriggerService,
  ) {}

  // ═══════════════════════════ PULL queries ════════════════════════════════════

  @Query(() => PullSchoolResponse, { name: 'syncPullSchool' })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'superadmin')
  async syncPullSchool(
    @Context('req') req: any,
    @Args('lastPullAt', { nullable: true }) lastPullAt?: Date,
  ): Promise<PullSchoolResponse> {
    return this.syncService.pullSchool(req.user.school_id, lastPullAt);
  }

  @Query(() => PullUsersResponse, { name: 'syncPullUsers' })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'superadmin')
  async syncPullUsers(
    @Context('req') req: any,
    @Args('hasLocalUsers', { type: () => Boolean, defaultValue: false }) hasLocalUsers: boolean,
    @Args('lastPullAt', { nullable: true }) lastPullAt?: Date,
  ): Promise<PullUsersResponse> {
    return this.syncService.pullUsers(req.user.school_id, hasLocalUsers, lastPullAt);
  }

  @Query(() => PullDeepTopicSummaryResponse, { name: 'syncPullDeepTopicSummaries' })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'superadmin')
  async syncPullDeepTopicSummaries(
    @Context('req') req: any,
    @Args('lastPullAt', { nullable: true }) lastPullAt?: Date,
  ): Promise<PullDeepTopicSummaryResponse> {
    return this.syncService.pullDeepTopicSummaries(req.user.school_id, lastPullAt);
  }

  @Query(() => PullCurriculumResponse, { name: 'syncPullCurriculum' })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'superadmin')
  async syncPullCurriculum(@Context('req') req: any): Promise<PullCurriculumResponse> {
    return this.syncService.pullCurriculum(req.user.school_id);
  }

  @Query(() => PullBatchesResponse, { name: 'syncPullBatches' })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'superadmin')
  async syncPullBatches(
    @Context('req') req: any,
    @Args('hasLocalBatches', { type: () => Boolean, defaultValue: false }) hasLocalBatches: boolean,
    @Args('lastPullAt', { nullable: true }) lastPullAt?: Date,
  ): Promise<PullBatchesResponse> {
    return this.syncService.pullBatches(req.user.school_id, hasLocalBatches, lastPullAt);
  }

  @Query(() => PullUserBatchEnrollmentsResponse, { name: 'syncPullUserBatchEnrollments' })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'superadmin')
  async syncPullUserBatchEnrollments(
    @Context('req') req: any,
    @Args('hasLocalEnrollments', { type: () => Boolean, defaultValue: false }) hasLocalEnrollments: boolean,
    @Args('lastPullAt', { nullable: true }) lastPullAt?: Date,
  ): Promise<PullUserBatchEnrollmentsResponse> {
    return this.syncService.pullUserBatchEnrollments(req.user.school_id, hasLocalEnrollments, lastPullAt);
  }

  @Query(() => PullUserClassEnrollmentsResponse, { name: 'syncPullUserClassEnrollments' })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'superadmin')
  async syncPullUserClassEnrollments(
    @Context('req') req: any,
    @Args('hasLocalEnrollments', { type: () => Boolean, defaultValue: false }) hasLocalEnrollments: boolean,
    @Args('lastPullAt', { nullable: true }) lastPullAt?: Date,
  ): Promise<PullUserClassEnrollmentsResponse> {
    return this.syncService.pullUserClassEnrollments(req.user.school_id, hasLocalEnrollments, lastPullAt);
  }

  @Query(() => PullUserQuestionStatsResponse, { name: 'syncPullUserQuestionStats' })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'superadmin')
  async syncPullUserQuestionStats(
    @Context('req') req: any,
    @Args('hasLocalStats', { type: () => Boolean, defaultValue: false }) hasLocalStats: boolean,
    @Args('lastPullAt', { nullable: true }) lastPullAt?: Date,
  ): Promise<PullUserQuestionStatsResponse> {
    return this.syncService.pullUserQuestionStats(req.user.school_id, hasLocalStats, lastPullAt);
  }

  @Mutation(() => Int, { name: 'syncAcknowledgePull' })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'superadmin')
  async syncAcknowledgePull(
    @Context('req') req: any,
    @Args('entity') entity: string,
    @Args('records', { type: () => [PulledRecordInput] })
    records: PulledRecordInput[],
  ): Promise<number> {
    return this.syncService.acknowledgePull(
      req.user.school_id,
      entity,
      records,
    );
  }

  // ═══════════════════════════ PUSH mutations ══════════════════════════════════

  @Mutation(() => SyncPushResponse, { name: 'syncPushUsers' })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'superadmin')
  async syncPushUsers(
    @Context('req') req: any,
    @Args('records', { type: () => [PushUserRecord] }) records: PushUserRecord[],
  ): Promise<SyncPushResponse> {
    await this.syncService.assertAcceptsLocalData(req.user.school_id);
    return this.syncService.pushUsers(req.user.school_id, records);
  }

  @Mutation(() => SyncPushResponse, { name: 'syncPushBatches' })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'superadmin')
  async syncPushBatches(
    @Context('req') req: any,
    @Args('records', { type: () => [PushBatchRecord] }) records: PushBatchRecord[],
  ): Promise<SyncPushResponse> {
    await this.syncService.assertAcceptsLocalData(req.user.school_id);
    return this.syncService.pushBatches(req.user.school_id, records);
  }

  @Mutation(() => SyncPushResponse, { name: 'syncPushUserBatchEnrollments' })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'superadmin')
  async syncPushUserBatchEnrollments(
    @Context('req') req: any,
    @Args('records', { type: () => [PushUserBatchEnrollmentRecord] }) records: PushUserBatchEnrollmentRecord[],
  ): Promise<SyncPushResponse> {
    await this.syncService.assertAcceptsLocalData(req.user.school_id);
    return this.syncService.pushUserBatchEnrollments(req.user.school_id, records);
  }

  @Mutation(() => SyncPushResponse, { name: 'syncPushUserClassEnrollments' })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'superadmin')
  async syncPushUserClassEnrollments(
    @Context('req') req: any,
    @Args('records', { type: () => [PushUserClassEnrollmentRecord] }) records: PushUserClassEnrollmentRecord[],
  ): Promise<SyncPushResponse> {
    await this.syncService.assertAcceptsLocalData(req.user.school_id);
    return this.syncService.pushUserClassEnrollments(req.user.school_id, records);
  }

  @Mutation(() => PushQuestionStatsAndTriggerResponse, { name: 'syncPushUserQuestionStats' })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'superadmin')
  async syncPushUserQuestionStats(
    @Context('req') req: any,
    @Args('records', { type: () => [PushUserQuestionStatRecord] }) records: PushUserQuestionStatRecord[],
    // Local servers from before automatic push do not send this
    @Args('analyse', { defaultValue: true }) analyse: boolean,
  ): Promise<PushQuestionStatsAndTriggerResponse> {
    await this.syncService.assertAcceptsLocalData(req.user.school_id);
    const result = await this.syncService.pushUserQuestionStats(req.user.school_id, records);

    let llmTriggered = false;
    let llmJobsQueued = 0;
    if (analyse && result.pushedIds.length > 0) {
      try {
        const llmResult = await this.llmTrigger.triggerAnalysisJobs({
          schoolId: req.user.school_id,
          pushedRecordIds: result.pushedIds,
        });
        llmTriggered = llmResult.triggeredJobs > 0;
        llmJobsQueued = llmResult.triggeredJobs ?? 0;
      } catch {
        // non-fatal
      }
    }

    return {
      success: result.success,
      processedCount: result.processedCount,
      failedCount: result.failedCount,
      errors: result.errors,
      llmTriggered,
      llmJobsQueued,
    };
  }

  @Mutation(() => SyncPushResponse, { name: 'syncDeleteUser' })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'superadmin')
  async syncDeleteUser(
    @Context('req') req: any,
    @Args('universalId') universalId: string,
  ): Promise<SyncPushResponse> {
    await this.syncService.assertAcceptsLocalData(req.user.school_id);
    return this.syncService.deleteCloudUser(universalId, req.user.school_id);
  }
}
