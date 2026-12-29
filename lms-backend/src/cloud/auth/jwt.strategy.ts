import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import * as dotenv from 'dotenv';
dotenv.config();

import { jwtBlacklist } from './auth.resolver';
import { CloudBackupService } from '../backup/backup.service';
import { isLoggedOut } from '../cache/cloud-cache';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_SECRET,
      // The request is needed to see the token itself (for the logout check)
      passReqToCallback: true,
    });
  }

  async validate(req: any, payload: any) {
    // Logged out: refused by every backend process
    const token = ExtractJwt.fromAuthHeaderAsBearerToken()(req);
    if (token && (jwtBlacklist.has(token) || (await isLoggedOut(token)))) {
      throw new UnauthorizedException('Token expired');
    }
    // After a restore, cloud logins made before it may belong to accounts
    // that are no longer in the database. School servers sign a new token
    // for every sync (origin 'local'), so they are not affected.
    const restoredAt = CloudBackupService.restoredAt;
    if (
      restoredAt &&
      payload.origin !== 'local' &&
      (!payload.iat || payload.iat * 1000 < restoredAt)
    ) {
      throw new UnauthorizedException('Please log in again');
    }
    return {
      id: payload.sub,
      sub: payload.sub,
      email: payload.email,
      role: payload.role,
      origin: payload.origin,
      school_id: payload.school_id ?? null,
      exp: payload.exp,
    };
  }
}
