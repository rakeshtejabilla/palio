import { Field, ObjectType } from '@nestjs/graphql';

@ObjectType()
export class MyAccount {
  @Field()
  email: string;

  @Field()
  first_name: string;

  @Field()
  last_name: string;

  @Field({ nullable: true })
  phone_number?: string;
}
