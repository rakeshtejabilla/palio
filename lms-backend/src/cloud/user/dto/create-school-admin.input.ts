import { InputType, Field } from '@nestjs/graphql';
import { IsEmail, IsString, MinLength, IsUUID } from 'class-validator';

@InputType()
export class CreateSchoolAdminInput {
  @Field()
  @IsEmail()
  email: string;

  @Field()
  @IsString()
  first_name: string;

  @Field()
  @IsString()
  last_name: string;

  @Field()
  @IsString()
  @MinLength(6)
  password: string;

  @Field()
  @IsUUID()
  school_id: string;
}
