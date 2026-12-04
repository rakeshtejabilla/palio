import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import * as dotenv from 'dotenv';
dotenv.config();

import { jwtBlacklist } from './auth.resolver';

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
