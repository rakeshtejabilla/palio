import { ObjectType, Field, Int } from '@nestjs/graphql';

/**
 * Response for LLM trigger mutation
 */
@ObjectType()
export class TriggerLLMAnalysisResponse {
  @Field(() => Boolean)
  success: boolean;

  @Field(() => Int)
  triggeredJobs: number;

  @Field(() => Int)
  affectedUsers: number;

  @Field(() => Int)
  affectedTopics: number;

  @Field(() => [String])
  errors: string[];

  @Field()
  message: string;
}