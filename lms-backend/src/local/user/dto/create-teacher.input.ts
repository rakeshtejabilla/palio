import { InputType, Field, Int } from '@nestjs/graphql';
import { IsOptional, IsString, MinLength, IsArray, IsInt, Min } from 'class-validator';
import { Type } from 'class-transformer';

@InputType()
export class CreateTeacherInput {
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

  @Field(() => [Int], { nullable: true })
  @IsOptional()
  @IsArray({ message: 'class_ids must be an array' })
  @IsInt({ each: true, message: 'Each class_id must be an integer' })
  @Min(1, { each: true, message: 'Each class_id must be a positive integer' })
  @Type(() => Number)
  class_ids?: number[];

  @Field(() => [Int], { nullable: true })
  @IsOptional()
  @IsArray({ message: 'subject_ids must be an array' })
  @IsInt({ each: true, message: 'Each subject_id must be an integer' })
  @Min(1, { each: true, message: 'Each subject_id must be a positive integer' })
  @Type(() => Number)
  subject_ids?: number[];
}
