import { ObjectType, Field } from '@nestjs/graphql';

@ObjectType()
export class RetryJobResponse {
  @Field()
  jobId: string;

  @Field()
  status: string;

  @Field()
  message: string;

  @Field()
  newJobId: string;
}