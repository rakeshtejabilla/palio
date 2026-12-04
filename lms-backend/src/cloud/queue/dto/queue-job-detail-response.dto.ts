import { ObjectType, Field, Int } from '@nestjs/graphql';
import GraphQLJSON from 'graphql-type-json';

@ObjectType()
export class QueueJobDetailResponse {
  @Field()
  jobId: string;

  @Field()
  state: string;

  @Field(() => Int)
  progress: number;

  @Field()
  createdAt: Date;

  @Field({ nullable: true })
  processedAt?: Date;

  @Field({ nullable: true })
  completedAt?: Date;

  @Field({ nullable: true })
  failedAt?: Date;

  @Field({ nullable: true })
  errorMessage?: string;

  @Field(() => GraphQLJSON, { nullable: true })
  stackTrace?: any;

  @Field(() => Int)
  attempts: number;

  @Field(() => Int)
  maxAttempts: number;

  @Field(() => GraphQLJSON)
  jobData: any;

  @Field(() => GraphQLJSON, { nullable: true })
  result?: any;

  @Field(() => Int, { nullable: true })
  delay?: number;

  @Field(() => Int, { nullable: true })
  priority?: number;
}