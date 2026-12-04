import { InputType, Field, Int } from '@nestjs/graphql';

@InputType()
export class UnassignTopicToBatchInput {
  @Field()
  batch_id: string;

  @Field(() => Int)
  topic_id: number;

  @Field()
  academic_year: string;
}
