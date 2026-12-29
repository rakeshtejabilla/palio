import { Resolver, Mutation, Args, Context } from '@nestjs/graphql';
import { AuthService } from './auth.service';
import { LoginResponse } from '../../common/dto/login-response.dto';
import { UseGuards, Optional, ForbiddenException } from '@nestjs/common';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { CloudResolver } from '../../common/decorators/resolver-type.decorator';
import { NetworkAccess, NetworkMode } from '../../common/guards/network.guard';
import { markLoggedOut } from '../cache/cloud-cache';

// In-memory JWT blacklist (for demo; use Redis/DB for prod)
export const jwtBlacklist = new Set<string>();

@Resolver()
@CloudResolver()
export class AuthResolver {
  constructor(@Optional() private readonly authService?: AuthService) {}

  private ensureServiceAvailable(): AuthService {
    if (!this.authService) {
      throw new ForbiddenException(
        'Cloud authentication service is not available. Please check your internet connection and ensure the cloud database is accessible.',
      );
    }
    return this.authService;
  }

  @Mutation(() => LoginResponse, { name: 'cloudLogin' })
  @NetworkAccess(NetworkMode.ONLINE)
  async login(
    @Args('email') email: string,
    @Args('password') password: string,
  ): Promise<LoginResponse> {
    return await this.ensureServiceAvailable().login(email, password);
  }

  @Mutation(() => Boolean, { name: 'cloudLogout' })
  @NetworkAccess(NetworkMode.ONLINE)
  @UseGuards(JwtAuthGuard)
  async logout(@Context('req') req): Promise<boolean> {
    const authHeader =
      req.headers['authorization'] || req.headers['Authorization'];
    if (!authHeader) return false;
    const token = authHeader.replace('Bearer ', '');
    jwtBlacklist.add(token);
    // Other backend processes must refuse it too
    await markLoggedOut(token, req.user?.exp);
    return true;
  }
}
