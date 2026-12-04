import { ObjectType, Field } from '@nestjs/graphql';

@ObjectType()
export class EnqueueJobResponse {
  @Field()
  jobId: string;

  @Field()
  status: string;

  @Field()
  message: string;
}