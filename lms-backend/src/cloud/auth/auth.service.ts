import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UserService } from '../user/user.service';
import { LoginResponse } from '../../common/dto/login-response.dto';
import * as bcrypt from 'bcrypt';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { User } from '../../database/entities/cloud/user.entity';
import { UpdateMyAccountInput } from '../../common/dto/update-my-account.input';
import { MyAccount } from '../../common/dto/my-account.dto';
import {
  findOwnAccount,
  updateOwnAccount,
} from '../../common/utils/own-account.util';

@Injectable()
export class AuthService {
  constructor(
    private userService: UserService,
    private jwtService: JwtService,
    @InjectDataSource('cloud') private dataSource: DataSource,
  ) {}

  async validateUser(identifier: string, pass: string) {
    const user = await this.userService.findByIdentifier(identifier);
    if (!user) {
      // A school account typed its email: say what to use instead
      if (identifier?.includes('@') && (await this.userService.findByEmail(identifier.trim()))) {
        throw new UnauthorizedException('Please log in with your login ID, not your email.');
      }
      return null;
    }

    if (user.deleted_at) {
      throw new UnauthorizedException('This account has been deleted.');
    }

    if (user.is_active === false) {
      throw new UnauthorizedException('Your account is deactivated. Please contact your administrator.');
    }

    if (await bcrypt.compare(pass, user.password)) {
      const { ...result } = user;
      return result;
    }
    return null;
  }

  async login(email: string, password: string): Promise<LoginResponse> {
    const user = await this.validateUser(email, password);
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
      origin: 'cloud',
      school_id: user.school ? user.school.id : null,
      school_name: user.school ? user.school.name : null,
    };
    return {
      access_token: this.jwtService.sign(payload),
      user_id: user.id,
      email: user.email,
      login_id: user.login_id,
      role: user.role.name,
      origin: 'cloud',
      school_id: user.school ? user.school.id : null,
      school_name: user.school ? user.school.name : null,
    };
  }
}
