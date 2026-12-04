import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UserService } from '../user/user.service';
import { LoginResponse } from '../../common/dto/login-response.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(
    private userService: UserService,
    private jwtService: JwtService,
  ) {}

  async validateUser(email: string, pass: string) {
    const user = await this.userService.findByEmail(email);
    if (!user) return null;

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

    const payload = {
      email: user.email,
      sub: user.id,
      role: user.role.name,
      first_name: user.first_name,
      last_name: user.last_name,
      origin: 'cloud',
      school_id: user.school ? user.school.id : null,
    };
    return {
      access_token: this.jwtService.sign(payload),
      user_id: user.id,
      email: user.email,
      role: user.role.name,
      origin: 'cloud',
      school_id: user.school ? user.school.id : null,
    };
  }
}
