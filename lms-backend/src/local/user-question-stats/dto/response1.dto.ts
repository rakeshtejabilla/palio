import { Field, Int, ObjectType } from '@nestjs/graphql';

@ObjectType()
export class VerdictSummaryDto {
  @Field()
  verdict: string;

  @Field(() => Int)
  count: number;
}

@ObjectType()
export class LearningProfileDto {
  @Field(() => [String])
  blooms_levels: string[];

  @Field(() => [String])
  strong_labels: string[];

  @Field(() => [String])
  average_labels: string[];

  @Field(() => [String])
  weak_labels: string[];

  @Field(() => [VerdictSummaryDto])
  verdicts_summary: VerdictSummaryDto[];
}

@ObjectType()
export class DeepTopicLearningDto {
  @Field()
  deep_topic_id: number;

  @Field()
  deep_topic_name: string;

  @Field(() => LearningProfileDto)
  learning_profile: LearningProfileDto;
}

@ObjectType()
export class UserSubmissionsDto1 {
  @Field()
  user_id: string;

  @Field()
  universal_id: string;

  @Field(() => [DeepTopicLearningDto])
  submissions: DeepTopicLearningDto[];
}
