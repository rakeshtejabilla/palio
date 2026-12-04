import { ObjectType, Field, Int, ID } from '@nestjs/graphql';
import GraphQLJSON from 'graphql-type-json';

@ObjectType()
export class VerdictSummaryItemDto {
  @Field()
  verdict: string;

  @Field(() => Int)
  count: number;

  @Field(() => GraphQLJSON)
  labels: Record<string, number>;
}

@ObjectType()
export class LearningProfileItemDto {
  @Field()
  blooms_level: string;

  @Field(() => [VerdictSummaryItemDto])
  verdicts_summary: VerdictSummaryItemDto[];
}

@ObjectType()
export class AggregatedSubmissionDto {
  @Field(() => ID)
  deep_topic_id: number | string;

  @Field()
  deep_topic_name: string;

  @Field(() => [LearningProfileItemDto])
  learning_profile: LearningProfileItemDto[];
}

@ObjectType()
export class AggregatedUserSubmissionsDto {
  @Field()
  user_id: string;

  @Field()
  universal_id: string;

  @Field(() => [AggregatedSubmissionDto])
  submissions: AggregatedSubmissionDto[];
}

@ObjectType()
export class LocalUsersAggregatedSubmissionsDto {
  @Field(() => [AggregatedUserSubmissionsDto])
  localUsersSubmissions: AggregatedUserSubmissionsDto[];
}