import { Field, InputType } from '@nestjs/graphql';
import { IsOptional, IsString, Matches, MinLength } from 'class-validator';

@InputType()
export class UpdateMyAccountInput {
  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  first_name?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  last_name?: string;

  /** Empty removes the number */
  @Field({ nullable: true })
  @IsOptional()
  @Matches(/^([6-9]\d{9})?$/, {
    message: 'Please enter a valid 10-digit phone number',
  })
  phone_number?: string;

  /** Required to set a new password */
  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  current_password?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  @MinLength(8, { message: 'Password must be at least 8 characters' })
  new_password?: string;
}
