import { registerEnumType } from '@nestjs/graphql';

export enum E_Blooms {
  MAX_BLOOMS = 6,
  MIN_BLOOMS = 1,
}

registerEnumType(E_Blooms, {
  name: 'E_Blooms',
});
