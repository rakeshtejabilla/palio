import {
  Args,
  Context,
  Field,
  ID,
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

@ObjectType()
class ClaimedSyncRequest {
  @Field(() => ID)
  id: string;

  @Field(() => SyncDirection)
  direction: SyncDirection;

  @Field(() => [SyncEntity])
  entities: SyncEntity[];
}

/**
 * Cloud counterpart of the local SyncResolver (loaded only when
 * IS_LOCAL_SERVER=false): same operations, so the Pull/Push buttons work on
 * both sites. See SyncRequestService.
 */
@Resolver()
@CloudResolver()
export class SyncRequestResolver {
  constructor(private readonly requests: SyncRequestService) {}

  @Mutation(() => SyncJob)
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher')
  async pullDataFromCloud(
    @Args('input') input: StartPullSyncInput,
    @Context('req') req: any,
  ): Promise<SyncJob> {
    this.requireSchool(req.user);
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
    return this.requests.create(SyncDirection.PUSH, input.entities, req.user);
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

  // ─── Called by the school's local server ───────────────────────────────────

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
