import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Optional,
  Logger,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { GqlExecutionContext } from '@nestjs/graphql';
import {
  RESOLVER_TYPE_KEY,
  ResolverType,
} from '../decorators/resolver-type.decorator';
import { ConnectionService } from '../services/connection.service';

export const NETWORK_KEY = 'network';
export enum NetworkMode {
  ONLINE = 'online',
  OFFLINE = 'offline',
  BOTH = 'both',
}

export const NetworkAccess = (mode: NetworkMode) => {
  return (target: any, propertyKey: string, descriptor: PropertyDescriptor) => {
    Reflect.defineMetadata(NETWORK_KEY, mode, descriptor.value);
    return descriptor;
  };
};

@Injectable()
export class NetworkGuard implements CanActivate {
  private readonly logger = new Logger(NetworkGuard.name);

  constructor(
    private reflector: Reflector,
    @Optional() private connectionService: ConnectionService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const ctx = GqlExecutionContext.create(context);
    const handler = ctx.getHandler();
    const class_ = ctx.getClass();

    const resolverType = this.reflector.get<ResolverType>(
      RESOLVER_TYPE_KEY,
      class_,
    );
    const requiredMode = this.reflector.get<NetworkMode>(NETWORK_KEY, handler);
    const isLocalServer = process.env.IS_LOCAL_SERVER === 'true';

    // Log what we're checking
    const handlerName = handler.name || 'unknown';
    this.logger.log(
      `🔍 Checking access: handler=${handlerName}, resolverType=${resolverType}, requiredMode=${requiredMode}, isLocalServer=${isLocalServer}`,
    );

    // First check resolver type with enhanced logic
    if (resolverType) {
      // In local mode, check if cloud module is available for cloud resolvers
      if (isLocalServer && resolverType === ResolverType.CLOUD) {
        // If ConnectionService is not available, block access
        if (!this.connectionService) {
          this.logger.warn(
            '❌ ConnectionService not available for cloud resolver',
          );
          throw new ForbiddenException(
            'Cloud endpoints are not accessible in local mode without connection service',
          );
        }

        // Use enhanced cloud module availability check (with live API re-check)
        let isCloudModuleAvailable =
          this.connectionService.isCloudModuleAvailable();
        if (!isCloudModuleAvailable) {
          isCloudModuleAvailable =
            await this.connectionService.checkCloudApiReachability();
        }
        this.logger.log(
          `☁️ Cloud module availability: ${isCloudModuleAvailable}`,
        );

        if (!isCloudModuleAvailable) {
          const statusSummary = this.connectionService.getStatusSummary();
          this.logger.warn(
            `❌ Cloud module not available. Status: ${JSON.stringify(statusSummary)}`,
          );

          throw new ForbiddenException(
            'Cloud endpoints are not accessible. The device appears to be offline or cloud connection is not established. Please check your internet connection and try again.',
          );
        }
        // Cloud module is available, allow access
        this.logger.log(
          '✅ Cloud resolver access granted in local mode (cloud module available)',
        );
        return true;
      }

      // In cloud mode, allow cloud resolvers if cloud is available
      if (!isLocalServer && resolverType === ResolverType.CLOUD) {
        if (
          !this.connectionService ||
          !this.connectionService.isCloudAvailable()
        ) {
          this.logger.warn(
            '❌ Cloud resolver access denied - cloud not available',
          );
          throw new ForbiddenException(
            'Cloud endpoints are not accessible. Please check your internet connection.',
          );
        }
        this.logger.log('✅ Cloud resolver access granted in cloud mode');
        return true;
      }

      // In cloud mode, block local resolvers
      if (!isLocalServer && resolverType === ResolverType.LOCAL) {
        this.logger.warn('❌ Local resolver access denied in cloud mode');
        throw new ForbiddenException(
          'Local endpoints are not accessible in cloud mode',
        );
      }

      // In local mode, allow local resolvers if local module is available
      if (isLocalServer && resolverType === ResolverType.LOCAL) {
        if (
          this.connectionService &&
          !this.connectionService.isLocalModuleAvailable()
        ) {
          this.logger.warn(
            '❌ Local resolver access denied - local module not available',
          );
          throw new ForbiddenException(
            'Local endpoints are not accessible. Local database connection may not be established.',
          );
        }
        this.logger.log('✅ Local resolver access granted in local mode');
        return true;
      }
    }

    // Then check network mode if specified
    if (requiredMode) {
      // If mode is BOTH, check that both local and cloud are available (for sync operations)
      if (requiredMode === NetworkMode.BOTH) {
        if (!isLocalServer) {
          throw new ForbiddenException(
            'BOTH mode requires local server mode to access both local and cloud connections',
          );
        }

        if (!this.connectionService) {
          throw new ForbiddenException('BOTH mode requires connection service');
        }

        const isLocalAvailable =
          this.connectionService.isLocalModuleAvailable();
        let isCloudAvailable =
          this.connectionService.isCloudModuleAvailable();

        if (!isCloudAvailable) {
          isCloudAvailable =
            await this.connectionService.checkCloudApiReachability();
        }

        if (!isLocalAvailable) {
          this.logger.warn(
            '❌ BOTH mode denied - local connection not available',
          );
          throw new ForbiddenException(
            'This operation requires both local and cloud access, but local database is not available',
          );
        }

        if (!isCloudAvailable) {
          this.logger.warn(
            '❌ BOTH mode denied - cloud connection not available',
          );
          throw new ForbiddenException(
            'This operation requires both local and cloud access, but cloud connection is not available. Please check your internet connection.',
          );
        }

        this.logger.log(
          '✅ BOTH mode access granted - both connections available',
        );
        return true;
      }

      // Check if endpoint requires ONLINE mode
      if (requiredMode === NetworkMode.ONLINE) {
        // In local server, check if cloud module is available
        if (isLocalServer) {
          if (!this.connectionService) {
            throw new ForbiddenException(
              'Online mode requires connection service',
            );
          }
          let isCloudModuleAvailable =
            this.connectionService.isCloudModuleAvailable();
          if (!isCloudModuleAvailable) {
            isCloudModuleAvailable =
              await this.connectionService.checkCloudApiReachability();
          }
          if (!isCloudModuleAvailable) {
            const statusSummary = this.connectionService.getStatusSummary();
            this.logger.warn(
              `❌ Online mode denied. Status: ${JSON.stringify(statusSummary)}`,
            );

            throw new ForbiddenException(
              'This endpoint requires online mode. Please check your internet connection.',
            );
          }
        } else {
          // In cloud server, check if cloud is available
          if (
            !this.connectionService ||
            !this.connectionService.isCloudAvailable()
          ) {
            throw new ForbiddenException(
              'This endpoint requires online mode and cloud connection.',
            );
          }
        }
        return true;
      }

      // Check if endpoint requires OFFLINE mode
      if (requiredMode === NetworkMode.OFFLINE) {
        // Only allow in local server mode
        if (!isLocalServer) {
          throw new ForbiddenException(
            'This endpoint requires offline mode and is only available in local server mode',
          );
        }
        return true;
      }
    }

    return true;
  }
}
