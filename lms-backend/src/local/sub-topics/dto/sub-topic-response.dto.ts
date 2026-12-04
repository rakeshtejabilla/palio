import { ObjectType, Field } from '@nestjs/graphql';

@ObjectType()
export class SubTopicResponse {
  @Field()
  topic_id: number;

  @Field()
  sub_topic_id: number;

  @Field()
  name: string;

  @Field()
  created_at: Date;

  @Field()
  updated_at: Date;
}
