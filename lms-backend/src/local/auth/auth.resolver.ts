import { Resolver, Mutation, Query, Args, Context } from '@nestjs/graphql';
import { AuthService } from './auth.service';
import { LoginResponse } from '../../common/dto/login-response.dto';
import { UpdateMyAccountInput } from '../../common/dto/update-my-account.input';
import { MyAccount } from '../../common/dto/my-account.dto';
import { RequestWithUser } from '../../common/types';

import { UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { NetworkAccess, NetworkMode } from 'src/common/guards/network.guard';
import { LocalResolver } from 'src/common/decorators/resolver-type.decorator';

// In-memory JWT blacklist (for demo; use Redis/DB for prod)
export const jwtBlacklist = new Set<string>();

@LocalResolver()
@Resolver()
export class AuthResolver {
  constructor(private readonly authService: AuthService) {}

  @Mutation(() => LoginResponse, { name: 'localLogin' })
  @NetworkAccess(NetworkMode.OFFLINE)
  async login(
    @Args('email') email: string,
    @Args('password') password: string,
  ): Promise<LoginResponse> {
    return await this.authService.login(email, password);
  }

  @Query(() => MyAccount)
  @NetworkAccess(NetworkMode.OFFLINE)
  @UseGuards(JwtAuthGuard)
  async getMyAccount(@Context('req') req: RequestWithUser): Promise<MyAccount> {
    return this.authService.getMyAccount(req.user.id);
  }

  @Mutation(() => LoginResponse)
  @NetworkAccess(NetworkMode.OFFLINE)
  @UseGuards(JwtAuthGuard)
  async updateMyAccount(
    @Args('input') input: UpdateMyAccountInput,
    @Context('req') req: RequestWithUser,
  ): Promise<LoginResponse> {
    return this.authService.updateMyAccount(req.user.id, input);
  }

  @Mutation(() => Boolean, { name: 'localLogout' })
  @NetworkAccess(NetworkMode.OFFLINE)
  @UseGuards(JwtAuthGuard)
  async logout(@Context('req') req): Promise<boolean> {
    const authHeader =
      req.headers['authorization'] || req.headers['Authorization'];
    if (!authHeader) return false;
    const token = authHeader.replace('Bearer ', '');
    jwtBlacklist.add(token);
    return true;
  }
}
