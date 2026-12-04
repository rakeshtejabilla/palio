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

    const ctx = GqlExecutionContext.create(context);
    const user = ctx.getContext().req.user;

    if (!user || !user.role) {
      throw new ForbiddenException('User role not found');
    }

    const hasRole = requiredRoles.includes(user.role);
    if (!hasRole) {
      throw new ForbiddenException(
        `User role '${user.role}' is not authorized. Required roles: ${requiredRoles.join(', ')}`,
      );
    }

    // Additional validation for school-specific operations
    const args = ctx.getArgs();
    if (user.role === 'admin' && args.input?.school_id) {
      // School Admin can only create users in their own school
      if (user.school_id && user.school_id !== args.input.school_id) {
        throw new ForbiddenException(
          'School Admin can only create users in their own school',
        );
      }
    }

    if (user.role === 'teacher' && args.input?.school_id) {
      // Teacher can only create students in their own school
      if (user.school_id && user.school_id !== args.input.school_id) {
        throw new ForbiddenException(
          'Teacher can only create students in their own school',
        );
      }
    }

    return true;
  }
}
