import { Resolver, Mutation, Query, Args } from '@nestjs/graphql';
import { SchoolService } from './school.service';
import { School } from '../../database/entities/cloud/school.entity';
import { CreateSchoolInput } from './dto/create-school.input';
import { UseGuards, Optional, ForbiddenException } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/guards/roles.decorator';
import { CloudResolver } from '../../common/decorators/resolver-type.decorator';
import { NetworkAccess, NetworkMode } from '../../common/guards/network.guard';

@Resolver(() => School)
@CloudResolver()
export class SchoolResolver {
  constructor(@Optional() private readonly service?: SchoolService) {}

  private ensureServiceAvailable(): SchoolService {
    if (!this.service) {
      throw new ForbiddenException(
        'Cloud service is not available. Please check your internet connection and ensure the cloud database is accessible.',
      );
    }
    return this.service;
  }

  @Query(() => [School])
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('superadmin')
  getSchools() {
    return this.ensureServiceAvailable().findAll();
  }

  @Mutation(() => School)
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('superadmin')
  createSchool(@Args('input') createSchoolInput: CreateSchoolInput) {
    return this.ensureServiceAvailable().createSchool(createSchoolInput);
  }

  @Mutation(() => School)
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('superadmin')
  updateSchool(
    @Args('id') id: string,
    @Args('name') name: string,
  ) {
    return this.ensureServiceAvailable().updateSchool(id, name);
  }

  @Mutation(() => School)
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('superadmin')
  setSchoolCloudOnly(
    @Args('id') id: string,
    @Args('cloudOnly') cloudOnly: boolean,
  ) {
    return this.ensureServiceAvailable().setSchoolCloudOnly(id, cloudOnly);
  }

  @Mutation(() => Boolean)
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('superadmin')
  deleteSchool(@Args('id') id: string) {
    return this.ensureServiceAvailable().deleteSchool(id);
  }
}
