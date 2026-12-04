import { ObjectType, Field, Int, Float } from '@nestjs/graphql';

/**
 * Response for LLM job analytics
 */
@ObjectType()
export class JobAnalyticsResponse {
  @Field(() => Int)
  totalJobs: number;

  @Field(() => Int)
  completedJobs: number;

  @Field(() => Int)
  failedJobs: number;

  @Field(() => Int)
  inProgressJobs: number;

  @Field(() => Int)
  queuedJobs: number;

  @Field(() => Float)
  averageProcessingTime: number; // in minutes

  @Field(() => Float)
  successRate: number; // percentage

  @Field(() => [SchoolJobStats])
  schoolStats: SchoolJobStats[];
}

/**
 * Per-school job statistics
 */
@ObjectType()
export class SchoolJobStats {
  @Field()
  schoolId: string;

  @Field()
  schoolName: string;

  @Field(() => Int)
  totalJobs: number;

  @Field(() => Int)
  completedJobs: number;

  @Field(() => Int)
  failedJobs: number;

  @Field(() => Float)
  successRate: number;
}