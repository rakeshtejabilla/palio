import { InputType, Field, ID } from '@nestjs/graphql';

@InputType()
export class AssignDeepTopicToBatchInput {
  @Field(() => ID)
  batch_id: string;

  @Field(() => ID)
  deep_topic_id: number;

  @Field(() => String)
  academic_year: string;
}
