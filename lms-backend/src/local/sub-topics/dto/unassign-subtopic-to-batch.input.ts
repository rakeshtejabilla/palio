import { InputType, Field, Int } from '@nestjs/graphql';

@InputType()
export class UnassignSubTopicToBatchInput {
  @Field()
  batch_id: string;

  @Field(() => Int)
  sub_topic_id: number;

  @Field()
  academic_year: string;
}
