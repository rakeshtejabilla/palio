import { Resolver, Mutation, Query, Args, Context } from '@nestjs/graphql';
import {
  UseGuards,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { SyncService } from './sync.service';
import { SyncJob } from '../../database/entities/local/sync-job.entity';
import { StartPullSyncInput } from './dto/start-pull-sync.input';
import { JwtAuthGuard as CloudJwtAuthGuard } from '../../cloud/auth/guards/jwt-auth.guard';
import { RolesGuard as CloudRolesGuard } from '../../cloud/auth/guards/roles.guard';
import { JwtAuthGuard as LocalJwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard as LocalRolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/guards/roles.decorator';
import { NetworkAccess, NetworkMode } from '../../common/guards/network.guard';

export interface AuthenticatedUser {
  sub: string; // Changed from number to string (UUID)
  universal_id?: string;
  email: string;
  role: string;
  origin: string;
  school_id?: string | null;
}

@Resolver()
export class SyncResolver {
  constructor(private readonly syncService: SyncService) {}

  /**
   * Pull data from cloud database to local database
   * School ID and User ID are extracted from bearer token
   */
  @Mutation(() => SyncJob, {
    description:
      'Pull data from cloud database to local database. School ID and User ID are extracted from bearer token.',
  })
  @UseGuards(
    CloudJwtAuthGuard,
    CloudRolesGuard,
    LocalJwtAuthGuard,
    LocalRolesGuard,
  )
  @Roles('admin', 'teacher')
  @NetworkAccess(NetworkMode.BOTH) // Initial pull needs cloud access only
  async pullDataFromCloud(
    @Args('input') input: StartPullSyncInput,
    @Context('req') req: { user: AuthenticatedUser; headers: { authorization?: string } },
  ): Promise<SyncJob> {
    const jwtToken = req.headers.authorization?.replace('Bearer ', '');

    // Validate that school_id exists in token
    if (!req.user.school_id) {
      throw new BadRequestException(
        'School ID not found in token. User must be associated with a school.',
      );
    }

    // Determine initiated_from based on user.origin
    const initiatedFrom: 'cloud' | 'local' =
      req.user.origin === 'cloud' ? 'cloud' : 'local';

    return this.syncService.pullDataFromCloud(
      input,
      req.user.school_id,
      req.user.sub,
      req.user.role,
      initiatedFrom,
      jwtToken,
    );
  }

  /**
   * Push data from local database to cloud database
   * School ID and User ID are extracted from bearer token
   */
  @Mutation(() => SyncJob, {
    description:
      'Push data from local database to cloud database. School ID and User ID are extracted from bearer token.',
  })
  @UseGuards(
    CloudJwtAuthGuard,
    CloudRolesGuard,
    LocalJwtAuthGuard,
    LocalRolesGuard,
  )
  @Roles('admin', 'teacher')
  @NetworkAccess(NetworkMode.BOTH) // Needs both local and cloud access
  async pushDataToCloud(
    @Args('input') input: StartPullSyncInput,
    @Context('req') req: { user: AuthenticatedUser; headers: { authorization?: string } },
  ): Promise<SyncJob> {
    // Extract JWT token from Authorization header
    const jwtToken = req.headers.authorization?.replace('Bearer ', '');
    
    // Validate that school_id exists in token
    if (!req.user.school_id) {
      throw new BadRequestException(
        'School ID not found in token. User must be associated with a school.',
      );
    }

    // Determine initiated_from based on user.origin
    const initiatedFrom: 'cloud' | 'local' =
      req.user.origin === 'cloud' ? 'cloud' : 'local';

    return this.syncService.pushDataToCloud(
      input,
      req.user.school_id,
      req.user.sub,
      req.user.role,
      initiatedFrom,
      jwtToken,
    );
  }

  /**
   * Get sync job by ID
   */
  @Query(() => SyncJob)
  @UseGuards(
    CloudJwtAuthGuard,
    CloudRolesGuard,
    LocalJwtAuthGuard,
    LocalRolesGuard,
  )
  @Roles('admin', 'teacher')
  @NetworkAccess(NetworkMode.BOTH) // Can be queried from either side
  async getSyncJob(
    @Args('id') id: string,
    @Context('req') req: { user: AuthenticatedUser },
  ): Promise<SyncJob> {
    const job = await this.syncService.getSyncJob(id);
    if (!job) {
      throw new Error(`Sync job ${id} not found`);
    }

    this.ensureJobVisibility(req.user, job);
    return job;
  }

  private ensureJobVisibility(user: AuthenticatedUser, job: SyncJob) {
    if (user.origin === 'cloud') {
      if (user.role === 'platformadmin' || user.role === 'superadmin') {
        return;
      }
      if (user.role === 'admin' && user.school_id === job.school_id) {
        return;
      }
      throw new ForbiddenException(
        'You are not allowed to view this sync job.',
      );
    }

    if (user.origin === 'local') {
      if (
        (user.role === 'admin' || user.role === 'teacher') &&
        user.school_id === job.school_id
      ) {
        return;
      }
      throw new ForbiddenException(
        'You are not allowed to view this sync job.',
      );
    }

    throw new ForbiddenException('Invalid authentication token scope.');
  }
}
