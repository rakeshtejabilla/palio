import { ObjectType, Field, Int } from '@nestjs/graphql';

@ObjectType()
export class ClassResponse {
  @Field()
  class_id: number;

  @Field()
  name: string;

  @Field()
  created_at: Date;

  @Field()
  updated_at: Date;
}

@ObjectType()
export class ClassAssignmentFailure {
  @Field(() => Int)
  class_id: number;

  @Field()
  error: string;
}

@ObjectType()
export class AssignClassesToUserResponse {
  @Field(() => [Int])
  success: number[];

  @Field(() => [ClassAssignmentFailure])
  failures: ClassAssignmentFailure[];
}

@ObjectType()
export class BatchUserAssignmentSuccess {
  @Field()
  user_id: string;

  @Field(() => [Int])
  class_ids: number[];
}

@ObjectType()
export class BatchUserAssignmentFailure {
  @Field()
  user_id: string;

  @Field(() => [ClassAssignmentFailure])
  failures: ClassAssignmentFailure[];
}

@ObjectType()
export class AssignClassesToBatchResponse {
  @Field(() => [BatchUserAssignmentSuccess])
  success: BatchUserAssignmentSuccess[];

  @Field(() => [BatchUserAssignmentFailure])
  failures: BatchUserAssignmentFailure[];
}
