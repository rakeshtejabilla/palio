import { BadRequestException } from '@nestjs/common';

/**
 * @PreventInLocalMode() - Decorator to prevent method execution in LOCAL mode
 *
 * Usage:
 * @PreventInLocalMode()
 * async generateSummary() { ... }
 *
 * Will throw BadRequestException if IS_LOCAL_SERVER=true
 */
export function PreventInLocalMode() {
  return function (
    target: any,
    propertyKey: string,
    descriptor: PropertyDescriptor,
  ) {
    const originalMethod = descriptor.value;

    descriptor.value = async function (...args: any[]) {
      const isLocalServer = process.env.IS_LOCAL_SERVER === 'true';

      if (isLocalServer) {
        throw new BadRequestException(
          `This operation (${propertyKey}) is not allowed in LOCAL mode`,
        );
      }

      return originalMethod.apply(this, args);
    };

    return descriptor;
  };
}
