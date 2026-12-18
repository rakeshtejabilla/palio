import { ObjectType, Field } from '@nestjs/graphql';

@ObjectType()
export class LoginResponse {
  @Field()
  access_token: string;

  @Field()
  user_id: string;

  @Field()
  email: string;

  @Field()
  role: string;

  @Field()
  origin: string;

  @Field({ nullable: true })
  school_id?: string | null;

  @Field({ nullable: true })
  login_id?: string;

  @Field({ nullable: true })
  school_name?: string;
}
