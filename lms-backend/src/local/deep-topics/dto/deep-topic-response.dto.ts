import { ObjectType, Field } from '@nestjs/graphql';

@ObjectType()
export class DeepTopicResponse {
  @Field()
  sub_topic_id: number;

  @Field()
  deep_topic_id: number;

  @Field()
  name: string;

  @Field()
  created_at: Date;

  @Field()
  updated_at: Date;
}
