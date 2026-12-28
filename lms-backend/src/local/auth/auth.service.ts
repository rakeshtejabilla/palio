import { Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UserService } from '../user/user.service';
import { SyncService } from '../syncJobs/sync.service';
import { CloudRequestPoller } from '../syncJobs/cloud-request-poller.service';
import { CloudAPIService } from '../../common/services/cloud-api.service';
import * as bcrypt from 'bcrypt';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { User } from '../../database/entities/local/user.entity';
import { UpdateMyAccountInput } from '../../common/dto/update-my-account.input';
import { MyAccount } from '../../common/dto/my-account.dto';
import {
  findOwnAccount,
  updateOwnAccount,
} from '../../common/utils/own-account.util';
import { LoginResponse } from '../../common/dto/login-response.dto';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private userService: UserService,
    private jwtService: JwtService,
    private syncService: SyncService,
    private cloudRequestPoller: CloudRequestPoller,
    @InjectDataSource('local') private dataSource: DataSource,
  ) {}

  async validateUser(email: string, pass: string) {
    if (!email) return null;
    const cleanEmail = email.trim();
    const user = await this.userService.findByIdentifier(cleanEmail);
    // A school account typed its email: say what to use instead
    if (!user && cleanEmail.includes('@') && (await this.userService.findByEmail(cleanEmail))) {
      throw new UnauthorizedException('Please log in with your login ID, not your email.');
    }
    if (!user) {
      console.warn(`[LocalAuth] User not found for email: "${email}"`);
      return null;
    }

    if (user.deleted_at) {
      throw new UnauthorizedException('This account has been deleted.');
    }

    if (user.is_active === false) {
      throw new UnauthorizedException('Your account is deactivated. Please contact your administrator.');
    }

    const isMatch = await bcrypt.compare(pass, user.password);

    if (isMatch) {
      const { ...result } = user;
      return result;
    }
    console.warn(`[LocalAuth] Password mismatch for user: "${email}"`);
    return null;
  }

  async login(email: string, password: string): Promise<LoginResponse> {
    const cleanEmail = email?.trim();
    let user = await this.validateUser(cleanEmail, password);

    // First-time bootstrap on a fresh/empty local DB: authenticate against Cloud
    // and restore the entire school dataset into local DB automatically.
    if (!user && cleanEmail && process.env.CLOUD_SERVER_URL) {
      try {
        const cloudApi = new CloudAPIService({
          cloudServerUrl: process.env.CLOUD_SERVER_URL,
          userToken: '',
          timeout: 15000,
        });
        const cloudAuth = await cloudApi.cloudLogin(cleanEmail, password);
        if (cloudAuth?.access_token && cloudAuth?.school_id) {
          this.logger.log(
            `[LocalAuth] User ${cleanEmail} authenticated via Cloud — restoring school ${cloudAuth.school_id} to local DB...`,
          );
          await this.syncService.runFullRestoreFromCloud(
            cloudAuth.school_id,
            cloudAuth.user_id,
            cloudAuth.role,
            cloudAuth.access_token,
          );
          // The person may have typed a login ID instead of an email
          user = await this.userService.findByIdentifier(cleanEmail);
        }
      } catch (err) {
        this.logger.warn(
          `[LocalAuth] Cloud bootstrap login skipped/failed for ${cleanEmail}: ${err.message}`,
        );
        if (/log in with your login ID/i.test(err.message ?? '')) {
          throw new UnauthorizedException('Please log in with your login ID, not your email.');
        }
      }
    }

    if (!user) throw new UnauthorizedException('Invalid credentials');

    return this.createSession(user);
  }

  async getMyAccount(userId: string): Promise<MyAccount> {
    return findOwnAccount(this.dataSource.getRepository(User), userId);
  }

  /** Returns a new token, because the name shown on the pages comes from it */
  async updateMyAccount(
    userId: string,
    input: UpdateMyAccountInput,
  ): Promise<LoginResponse> {
    const user = await updateOwnAccount(
      this.dataSource.getRepository(User),
      userId,
      input,
    );
    return this.createSession(user);
  }

  private createSession(user: User): LoginResponse {
    const payload = {
      email: user.email,
      login_id: user.login_id,
      sub: user.id,
      role: user.role.name,
      first_name: user.first_name,
      last_name: user.last_name,
      origin: 'local',
      school_id: user.school ? user.school.id : null,
      school_name: user.school ? user.school.name : null,
    };
    const accessToken = this.jwtService.sign(payload);

    // Sync right away instead of at the next check
    this.cloudRequestPoller.wake();

    return {
      access_token: accessToken,
      user_id: user.id,
      email: user.email,
      login_id: user.login_id,
      role: user.role.name,
      origin: 'local',
      school_id: user.school ? user.school.id : null,
      school_name: user.school ? user.school.name : null,
    };
  }
}
