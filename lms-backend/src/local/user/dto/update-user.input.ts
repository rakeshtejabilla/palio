import { InputType, Field } from '@nestjs/graphql';

@InputType()
export class UpdateUserDto {
  @Field({ nullable: true })
  email_id?: string;

  @Field({ nullable: true })
  first_name?: string;

  @Field({ nullable: true })
  last_name?: string;

  @Field({ nullable: true })
  phone_number?: string;

  @Field({ nullable: true })
  role?: string;

  @Field({ nullable: true })
  password?: string;

  @Field({ nullable: true })
  is_active?: boolean;
}
