import { ObjectType, Field, Int } from '@nestjs/graphql';

@ObjectType()
export class SubmitAnswersResponse {
  @Field()
  message: string;

  @Field(() => Int, { nullable: true })
  blooms_id?: number;

  @Field({ nullable: true })
  redirect?: boolean;
}
