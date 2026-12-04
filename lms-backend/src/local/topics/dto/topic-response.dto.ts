import { ObjectType, Field } from '@nestjs/graphql';

@ObjectType()
export class TopicResponse {
  @Field()
  topic_id: number;

  @Field()
  subject_id: number;

  @Field()
  name: string;

  @Field()
  created_at: Date;

  @Field()
  updated_at: Date;
}
