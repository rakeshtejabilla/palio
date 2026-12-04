import { registerEnumType } from '@nestjs/graphql';

export enum SyncDirection {
  INITIAL = 'INITIAL',
  PULL = 'PULL',
  PUSH = 'PUSH',
  BIDIRECTIONAL = 'BIDIRECTIONAL',
}

registerEnumType(SyncDirection, {
  name: 'SyncDirection',
  description:
    'Direction of data synchronization between cloud and local stores.',
});
