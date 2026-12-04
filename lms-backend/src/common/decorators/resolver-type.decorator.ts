import { SetMetadata } from '@nestjs/common';

export const RESOLVER_TYPE_KEY = 'resolver_type';

export enum ResolverType {
  CLOUD = 'cloud',
  LOCAL = 'local',
}

export function CloudResolver() {
  return SetMetadata(RESOLVER_TYPE_KEY, ResolverType.CLOUD);
}

export function LocalResolver() {
  return SetMetadata(RESOLVER_TYPE_KEY, ResolverType.LOCAL);
}
