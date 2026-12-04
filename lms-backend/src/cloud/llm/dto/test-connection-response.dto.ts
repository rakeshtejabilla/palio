import { ObjectType, Field } from '@nestjs/graphql';

@ObjectType()
export class TestConnectionResponse {
  @Field()
  status: string;

  @Field()
  message: string;
}