import { InputType, Field, ID } from '@nestjs/graphql';

@InputType()
export class AssignTopicToBatchInput {
  @Field(() => ID)
  batch_id: string;

  @Field(() => ID)
  topic_id: number;

  @Field(() => String)
  academic_year: string;
}
