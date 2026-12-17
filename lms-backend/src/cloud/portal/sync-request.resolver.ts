import {
  Args,
  Context,
  Field,
  ID,
  Int,
  Mutation,
  ObjectType,
  Query,
  Resolver,
} from '@nestjs/graphql';
import {
  BadRequestException,
  ForbiddenException,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/guards/roles.decorator';
import { CloudResolver } from '../../common/decorators/resolver-type.decorator';
import { NetworkAccess, NetworkMode } from '../../common/guards/network.guard';
import { SyncJob } from '../../database/entities/local/sync-job.entity';
import { StartPullSyncInput } from '../../local/syncJobs/dto/start-pull-sync.input';
import { SyncDirection } from '../../local/syncJobs/enums/sync-direction.enum';
import { SyncEntity } from '../../local/syncJobs/enums/sync-entity.enum';
import { SyncRequestService } from './sync-request.service';
import { CloudAnalysisService } from './cloud-analysis.service';
import { CloudPortalService } from './cloud-portal.service';
import { CloudSyncService } from '../sync/cloud-sync.service';
import { SchoolService } from '../school/school.service';

@ObjectType()
class ClaimedSyncRequest {
  @Field(() => ID)
  id: string;

  @Field(() => SyncDirection)
  direction: SyncDirection;

  @Field(() => [SyncEntity])
  entities: SyncEntity[];
}

@ObjectType()
class AnalysisStatus {
  @Field(() => Int)
  waiting: number;

  @Field()
  running: boolean;

  @Field()
  cloud_only: boolean;
}

@ObjectType()
class SchoolState {
  @Field()
  cloud_only: boolean;

  @Field()
  has_changes: boolean;
}

@ObjectType()
class SchoolSyncSummary {
  @Field(() => Int)
  students: number;

  @Field(() => Int)
  teachers: number;

  @Field(() => Int)
  batches: number;

  @Field(() => Int)
  answers: number;

  @Field({ nullable: true })
  last_push_at?: Date;

  @Field({ nullable: true })
  last_push_error?: string;
}

/**
 * Cloud counterpart of the local SyncResolver (loaded only when
 * IS_LOCAL_SERVER=false): same operations, so the Pull/Push buttons work on
 * both sites. See SyncRequestService.
 */
@Resolver()
@CloudResolver()
export class SyncRequestResolver {
  constructor(
    private readonly requests: SyncRequestService,
    private readonly analysis: CloudAnalysisService,
    private readonly portal: CloudPortalService,
    private readonly schools: SchoolService,
    private readonly sync: CloudSyncService,
  ) {}

  @Mutation(() => SyncJob)
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher')
  async pullDataFromCloud(
    @Args('input') input: StartPullSyncInput,
    @Context('req') req: any,
  ): Promise<SyncJob> {
    this.requireSchool(req.user);
    if (await this.portal.isCloudOnly(req.user.school_id)) {
      const { waiting, running } = await this.analysis.getStatus(
        req.user.school_id,
      );
      const note = running
        ? 'Analysis is still running. Please click Pull again in a few minutes.'
        : waiting
          ? `The latest analytics are loaded. ${waiting} newer answer(s) are not analysed yet: click Push first.`
          : 'The latest analytics are loaded.';
      return this.requests.createCompleted(SyncDirection.PULL, req.user, note);
    }
    return this.requests.create(SyncDirection.PULL, input.entities, req.user);
  }

  @Mutation(() => SyncJob)
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher')
  async pushDataToCloud(
    @Args('input') input: StartPullSyncInput,
    @Context('req') req: any,
  ): Promise<SyncJob> {
    this.requireSchool(req.user);
    const sent = await this.analysis.analyseWaiting(req.user.school_id);
    const note = sent
      ? `${sent} answer(s) sent for analysis. Click Pull in a few minutes to see the result.`
      : 'All answers on the cloud are already analysed or being analysed.';
    if (await this.portal.isCloudOnly(req.user.school_id)) {
      return this.requests.createCompleted(SyncDirection.PUSH, req.user, note);
    }
    return this.requests.create(
      SyncDirection.PUSH,
      input.entities,
      req.user,
      note,
    );
  }

  @Query(() => SyncJob)
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher')
  async getSyncJob(
    @Args('id') id: string,
    @Context('req') req: any,
  ): Promise<SyncJob> {
    this.requireSchool(req.user);
    return this.requests.get(id, req.user.school_id);
  }

  @Query(() => AnalysisStatus)
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher')
  async getAnalysisStatus(@Context('req') req: any): Promise<AnalysisStatus> {
    this.requireSchool(req.user);
    return {
      ...(await this.analysis.getStatus(req.user.school_id)),
      cloud_only: await this.portal.isCloudOnly(req.user.school_id),
    };
  }

  @Query(() => Boolean, {
    description: 'In Local mode the cloud site is view only for the school',
  })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher', 'student')
  async isSchoolInCloudMode(@Context('req') req: any): Promise<boolean> {
    this.requireSchool(req.user);
    return this.portal.isCloudOnly(req.user.school_id);
  }

  @Query(() => SchoolSyncSummary)
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('superadmin')
  async getSchoolSyncSummary(
    @Args('id') id: string,
  ): Promise<SchoolSyncSummary> {
    const [counts, push] = await Promise.all([
      this.schools.getRecordCounts(id),
      this.requests.getLastPush(id),
    ]);
    return {
      ...counts,
      last_push_at: push ? new Date(push.at) : undefined,
      last_push_error: push?.error ?? undefined,
    };
  }

  // ─── Called by the school's local server ───────────────────────────────────

  @Query(() => SchoolState)
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  async syncGetSchoolState(@Context('req') req: any): Promise<SchoolState> {
    this.requireLocalServer(req.user);
    const schoolId = req.user.school_id;
    return {
      cloud_only: await this.portal.isCloudOnly(schoolId),
      has_changes: await this.sync.hasChangesForLocal(schoolId),
    };
  }

  @Mutation(() => Int)
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher')
  async syncStartAnalysis(@Context('req') req: any): Promise<number> {
    this.requireLocalServer(req.user);
    await this.sync.assertAcceptsLocalData(req.user.school_id);
    return this.analysis.analyseWaiting(req.user.school_id);
  }

  @Mutation(() => [ClaimedSyncRequest])
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  async claimSyncRequests(
    @Context('req') req: any,
  ): Promise<ClaimedSyncRequest[]> {
    this.requireLocalServer(req.user);
    return this.requests.claim(req.user.school_id);
  }

  @Mutation(() => Boolean)
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  async completeSyncRequest(
    @Args('id') id: string,
    @Args('success') success: boolean,
    @Args('errorMessage', { nullable: true }) errorMessage: string,
    @Context('req') req: any,
  ): Promise<boolean> {
    this.requireLocalServer(req.user);
    return this.requests.complete(
      id,
      req.user.school_id,
      success,
      errorMessage,
    );
  }

  @Mutation(() => Boolean)
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher')
  async syncReportPushFinished(
    @Args('errorMessage', { nullable: true }) errorMessage: string,
    @Context('req') req: any,
  ): Promise<boolean> {
    this.requireLocalServer(req.user);
    await this.requests.recordPush(req.user.school_id, errorMessage);
    return true;
  }

  private requireSchool(user: any) {
    if (!user?.school_id) {
      throw new BadRequestException(
        'School ID not found in token. User must be associated with a school.',
      );
    }
  }

  private requireLocalServer(user: any) {
    this.requireSchool(user);
    if (user.origin !== 'local') {
      throw new ForbiddenException('Only a school local server can do this.');
    }
  }
}
