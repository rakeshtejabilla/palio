import { ForbiddenException, Optional, UseGuards } from '@nestjs/common';
import { Resolver, Query, Args, Context } from '@nestjs/graphql';
import { BatchService } from './batch.service';
import { Batch } from '../../database/entities/cloud/batch.entity';
import { BatchAdminDto, AcademicYearDto } from './dto/batch-admin.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/guards/roles.decorator';
import { AuthenticatedUser } from '../../common/types';

@Resolver(() => Batch)
export class BatchResolver {
  constructor(@Optional() private readonly service?: BatchService) {}

  private ensureServiceAvailable(): BatchService {
    if (!this.service) {
      throw new ForbiddenException(
        'Cloud service is not available. Please check your internet connection and ensure the cloud database is accessible.',
      );
    }
    return this.service;
  }

  @Query(() => [Batch])
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher')
  async batches(@Context('user') user: AuthenticatedUser) {
    return this.ensureServiceAvailable().findAll(user);
  }

  @Query(() => Batch, { nullable: true })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher')
  async batch(
    @Args('id') id: string,
    @Context('user') user: AuthenticatedUser,
  ) {
    return this.ensureServiceAvailable().findById(id, user);
  }

  @Query(() => [BatchAdminDto])
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('superadmin')
  async getAllBatches() {
    return this.ensureServiceAvailable().getAllBatches();
  }

  @Query(() => [AcademicYearDto], { name: 'getCloudAcademicYears' })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('superadmin')
  async getCloudAcademicYears(
    @Args('batchIds', { type: () => [String], nullable: true })
    batchIds?: string[],
  ) {
    return this.ensureServiceAvailable().getAllAcademicYears(batchIds);
  }
}
