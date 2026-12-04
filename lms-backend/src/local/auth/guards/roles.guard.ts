import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { GqlExecutionContext } from '@nestjs/graphql';
import { ROLES_KEY } from './roles.decorator';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<string[]>(
      ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );
    if (!requiredRoles) return true;

    let user: any;
    let args: any;

    if (context.getType() === 'http') {
      // REST context
      const request = context.switchToHttp().getRequest();
      user = request.user;
    } else if (
      context.getType() === 'rpc' ||
      GqlExecutionContext.create(context)
    ) {
      // GraphQL context
      const ctx = GqlExecutionContext.create(context);
      user = ctx.getContext().req.user;
      args = ctx.getArgs();
    }

    if (!user || !user.role) {
      throw new ForbiddenException('User role not found');
    }

    const hasRole = requiredRoles.includes(user.role);
    if (!hasRole) {
      throw new ForbiddenException(
        `User role '${user.role}' is not authorized. Required roles: ${requiredRoles.join(', ')}`,
      );
    }

    // Additional validation for school-specific operations (GraphQL only)
    if (args && user.role === 'admin' && args.input && args.input.school_id) {
      if (user.school_id && user.school_id !== args.input.school_id) {
        throw new ForbiddenException(
          'School Admin can only create users in their own school',
        );
      }
    }

    if (args && user.role === 'teacher' && args.input && args.input.school_id) {
      if (user.school_id && user.school_id !== args.input.school_id) {
        throw new ForbiddenException(
          'Teacher can only create students in their own school',
        );
      }
    }

    return true;
  }
}
