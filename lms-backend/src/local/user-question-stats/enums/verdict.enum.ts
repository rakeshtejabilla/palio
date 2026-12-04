import { registerEnumType } from '@nestjs/graphql';

export enum E_Verdict {
  PASSED = 'passed',
  FAILED = 'failed',
}

registerEnumType(E_Verdict, {
  name: 'E_Verdict',
  description: 'The verdict of a quiz or assessment',
});
