import { ObjectType, Field } from '@nestjs/graphql';

@ObjectType()
export class JobStatusResponse {
  @Field()
  jobId: string;

  @Field()
  state: string;

  @Field({ nullable: true })
  progress: number;

  @Field()
  message: string;
}