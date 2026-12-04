import { InputType, Field, Int } from '@nestjs/graphql';

@InputType()
export class UnassignSubTopicToUserInput {
  @Field()
  user_id: string;

  @Field(() => Int)
  sub_topic_id: number;
}
