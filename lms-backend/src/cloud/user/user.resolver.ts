import { Resolver, Mutation, Args, Query, Context, ID, Int } from '@nestjs/graphql';
import { UseGuards, Optional, ForbiddenException } from '@nestjs/common';
import { UserService } from './user.service';
import { User } from '../../database/entities/cloud/user.entity';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/guards/roles.decorator';
import { PlatformSecretGuard } from '../auth/guards/platform-secret.guard';
import { CreateSuperAdminInput } from './dto/create-super-admin.input';
import { CreateSchoolAdminInput } from './dto/create-school-admin.input';
import { CloudResolver } from '../../common/decorators/resolver-type.decorator';
import { NetworkAccess, NetworkMode } from '../../common/guards/network.guard';

@Resolver(() => User)
@CloudResolver()
export class UserResolver {
  constructor(@Optional() private service?: UserService) {}

  private ensureServiceAvailable(): UserService {
    if (!this.service) {
      throw new ForbiddenException(
        'Cloud service is not available. Please check your internet connection and ensure the cloud database is accessible.',
      );
    }
    return this.service;
  }

  @NetworkAccess(NetworkMode.ONLINE)
  @Query(() => Boolean, { name: 'isCloudSetupRequired' })
  async isCloudSetupRequired(): Promise<boolean> {
    return this.ensureServiceAvailable().isSetupRequired();
  }

  @NetworkAccess(NetworkMode.ONLINE)
  @Mutation(() => User, { name: 'setupInitialSuperAdmin' })
  async setupInitialSuperAdmin(@Args('input') input: CreateSuperAdminInput) {
    return this.ensureServiceAvailable().setupInitialSuperAdmin(input);
  }

  @UseGuards(PlatformSecretGuard)
  @NetworkAccess(NetworkMode.ONLINE)
  @Mutation(() => User)
  async createSuperAdmin(@Args('input') input: CreateSuperAdminInput) {
    return this.ensureServiceAvailable().createSuperAdmin(input);
  }

  // Super Admin creates School Admin using bearer token
  @Mutation(() => User)
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('superadmin')
  async createSchoolAdmin(@Args('input') input: CreateSchoolAdminInput) {
    return this.ensureServiceAvailable().createSchoolAdmin(input);
  }

  @Mutation(() => User)
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('superadmin')
  async createCloudUser(
    @Args('email') email: string,
    @Args('password') password: string,
    @Args('first_name') first_name: string,
    @Args('last_name') last_name: string,
    @Args('role_name') role_name: string,
    @Args('school_id', { nullable: true }) school_id?: string,
  ) {
    return this.ensureServiceAvailable().createGenericUser({
      email,
      password,
      first_name,
      last_name,
      role_name,
      school_id,
    });
  }

  @Mutation(() => User)
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('superadmin')
  async updateCloudUserStatus(
    @Args('id') id: string,
    @Args('is_active') is_active: boolean,
  ) {
    return this.ensureServiceAvailable().updateStatus(id, is_active);
  }

  @Mutation(() => Boolean)
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('superadmin')
  async deleteCloudUser(@Args('id') id: string) {
    return this.ensureServiceAvailable().deleteUser(id);
  }

  /** Returns how many users were deleted */
  @Mutation(() => Int)
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('superadmin')
  async deleteCloudUsers(
    @Args('ids', { type: () => [ID] }) ids: string[],
  ): Promise<number> {
    return this.ensureServiceAvailable().deleteUsers(ids);
  }

  @Mutation(() => User)
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('superadmin')
  async updateCloudUser(
    @Args('id') id: string,
    @Args('first_name', { nullable: true }) first_name?: string,
    @Args('last_name', { nullable: true }) last_name?: string,
    @Args('email', { nullable: true }) email?: string,
    @Args('password', { nullable: true }) password?: string,
    @Args('role_name', { nullable: true }) role_name?: string,
    @Args('school_id', { nullable: true }) school_id?: string,
    @Args('is_active', { nullable: true }) is_active?: boolean,
  ) {
    return this.ensureServiceAvailable().updateUser({
      id,
      first_name,
      last_name,
      email,
      password,
      role_name,
      school_id,
      is_active,
    });
  }

  @Query(() => [User], { name: 'cloudUsers' })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('superadmin')
  async users(
    @Context('req') req: { user: any },
    @Args('role', { type: () => String, nullable: true }) role?: string,
  ) {
    return this.ensureServiceAvailable().findAll(req.user, role);
  }
}
