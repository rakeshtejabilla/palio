import { InputType, Field, ID } from '@nestjs/graphql';

@InputType()
export class AssignSubTopicToBatchInput {
  @Field(() => ID)
  batch_id: string;

  @Field(() => ID)
  sub_topic_id: number;

  @Field(() => String)
  academic_year: string;
}
