import { InputType, Field, Int } from '@nestjs/graphql';

@InputType()
export class UnassignTopicToUserInput {
  @Field()
  user_id: string;

  @Field(() => Int)
  topic_id: number;
}
