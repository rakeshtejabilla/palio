import { InputType, Field, Int } from '@nestjs/graphql';
import { Type } from 'class-transformer';
import { IsString, MinLength, Length, IsInt, Min, IsOptional } from 'class-validator';

@InputType()
export class CreateStudentInput {
  @Field()
  @IsString()
  email: string;

  @Field()
  @IsString()
  first_name: string;

  @Field()
  @IsString()
  last_name: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  phone_number?: string;

  @Field()
  @IsString()
  @MinLength(6)
  password: string;

  @Field()
  @IsString()
  batch_id: string;

  @Field()
  @IsString()
  @Length(9, 9, {
    message: 'Academic year must be in format YYYY-YYYY (e.g., 2024-2025)',
  })
  academic_year: string;

  @Field(() => Int, { nullable: true })
  @IsOptional()
  @IsInt({ message: 'class_id must be an integer' })
  @Min(1, { message: 'class_id must be a positive integer' })
  @Type(() => Number)
  class_id?: number;
}
