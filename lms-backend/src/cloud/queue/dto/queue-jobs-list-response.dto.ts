import { ObjectType, Field, Int } from '@nestjs/graphql';

@ObjectType()
export class QueueJobListItem {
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
  failedAt?: Date;

  @Field({ nullable: true })
  errorMessage?: string;

  @Field(() => Int)
  attempts: number;

  @Field(() => Int)
  maxAttempts: number;

  @Field({ nullable: true })
  schoolId?: string;

  @Field(() => Int, { nullable: true })
  affectedUsers?: number;

  @Field(() => Int, { nullable: true })
  affectedTopics?: number;
}

@ObjectType()
export class QueueJobsListResponse {
  @Field(() => [QueueJobListItem])
  jobs: QueueJobListItem[];

  @Field(() => Int)
  totalJobs: number;

  @Field(() => Int)
  activeJobs: number;

  @Field(() => Int)
  completedJobs: number;

  @Field(() => Int)
  failedJobs: number;

  @Field(() => Int)
  delayedJobs: number;
}