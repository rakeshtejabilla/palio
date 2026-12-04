import { ObjectType, Field, ID } from '@nestjs/graphql';
import GraphQLJSON from 'graphql-type-json';

@ObjectType()
export class LocalDeepTopicAnalyticsDto {
  @Field(() => ID)
  id: string;

  @Field()
  deep_topic_id: number;

  @Field()
  deep_topic_name: string;

  @Field()
  summary: string;

  @Field(() => GraphQLJSON, { nullable: true })
  verdict_summary?: any;

  @Field(() => GraphQLJSON, { nullable: true })
  verdict_score?: any;

  @Field()
  created_at: Date;

  @Field()
  updated_at: Date;
}

@ObjectType()
export class LocalStudentAnalyticsResponse {
  @Field()
  user_id: string;

  @Field()
  universal_id: string;

  @Field()
  first_name: string;

  @Field()
  last_name: string;

  @Field()
  email: string;

  @Field({ nullable: true })
  school_name?: string;

  @Field(() => [LocalDeepTopicAnalyticsDto])
  deep_topics_summary: LocalDeepTopicAnalyticsDto[];

  @Field()
  total_deep_topics: number;
}