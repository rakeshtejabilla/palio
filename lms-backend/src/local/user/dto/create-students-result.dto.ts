import { ObjectType, Field, Int } from '@nestjs/graphql';
import { LocalUsersResponse } from './local-users-response.dto';

@ObjectType()
export class StudentCreationError {
  @Field(() => Int)
  index: number;

  @Field()
  email: string;

  @Field()
  error: string;
}

@ObjectType()
export class CreateStudentsResult {
  @Field(() => [LocalUsersResponse])
  success: LocalUsersResponse[];

  @Field(() => [StudentCreationError])
  failures: StudentCreationError[];

  @Field(() => Int)
  totalAttempted: number;

  @Field(() => Int)
  successCount: number;

  @Field(() => Int)
  failureCount: number;
}
