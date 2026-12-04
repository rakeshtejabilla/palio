import { Field, ObjectType, Int, Float } from '@nestjs/graphql';

@ObjectType()
export class BloomsDistributionDto {
  @Field(() => Int)
  blooms_id: number;

  @Field()
  blooms_name: string;

  @Field(() => Int)
  count: number;
}

@ObjectType()
export class VerdictSummaryDto {
  @Field()
  verdict: string;

  @Field(() => Int)
  count: number;
}

@ObjectType()
export class LabelSummaryDto {
  @Field()
  label: string;

  @Field(() => Int)
  count: number;
}

@ObjectType()
export class DeepTopicSummaryDto {
  @Field(() => Int)
  total_questions: number;

  @Field(() => Int)
  total_time_spent: number;

  @Field(() => [BloomsDistributionDto])
  blooms_distribution: BloomsDistributionDto[];

  @Field(() => Int)
  correct_count: number;

  @Field(() => Int)
  wrong_count: number;

  @Field(() => Float)
  accuracy: number;

  @Field(() => [VerdictSummaryDto])
  verdicts_summary: VerdictSummaryDto[];

  @Field(() => [LabelSummaryDto], { nullable: true })
  labels_summary?: LabelSummaryDto[];

  @Field(() => [String], { nullable: true })
  example_questions?: string[];
}

@ObjectType()
export class DeepTopicSubmissionDto {
  @Field()
  deep_topic_id: number;

  @Field()
  deep_topic_name: string;

  @Field(() => DeepTopicSummaryDto)
  summary: DeepTopicSummaryDto;
}

@ObjectType()
export class UserSubmissionsDto {
  @Field()
  user_id: string;

  @Field()
  universal_id: string;

  @Field(() => [DeepTopicSubmissionDto])
  submissions: DeepTopicSubmissionDto[];
}
