import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import * as dotenv from 'dotenv';
dotenv.config();

import { jwtBlacklist } from './auth.resolver';
import { CloudBackupService } from '../backup/backup.service';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_SECRET,
    });
  }

  async validate(
    payload: any,
    done: (err: any, user?: any, info?: any) => void,
    req?: any,
  ) {
    // Check if token is blacklisted
    const authHeader =
      req?.headers?.authorization || req?.headers?.Authorization;
    const token = authHeader?.replace('Bearer ', '');
    if (token && jwtBlacklist.has(token)) {
      return done(new UnauthorizedException('Token expired'), false);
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
      return done(new UnauthorizedException('Please log in again'), false);
    }
    return done(null, {
      id: payload.sub,
      sub: payload.sub,
      email: payload.email,
      role: payload.role,
      origin: payload.origin,
      school_id: payload.school_id ?? null,
    });
  }
}
