import { registerEnumType } from '@nestjs/graphql';

export enum SyncStatus {
  PENDING = 'PENDING',
  RUNNING = 'RUNNING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
}

registerEnumType(SyncStatus, {
  name: 'SyncStatus',
  description: 'Runtime status of a sync job.',
});
