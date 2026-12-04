import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import { GqlExecutionContext } from '@nestjs/graphql';

@Injectable()
export class PlatformSecretGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const ctx = GqlExecutionContext.create(context);
    const req = ctx.getContext().req;

    const platformSecret = req.headers['x-platform-secret'];
    const expectedSecret = process.env.PLATFORM_SECRET || 'your-secret-key';

    if (!platformSecret || platformSecret !== expectedSecret) {
      throw new UnauthorizedException('Invalid platform secret');
    }

    return true;
  }
}
