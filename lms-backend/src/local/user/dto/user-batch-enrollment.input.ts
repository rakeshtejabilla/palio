import { InputType, Field } from '@nestjs/graphql';
import {
  IsUUID,
  IsString,
  IsEnum,
  IsOptional,
  IsDateString,
  Length,
} from 'class-validator';

@InputType()
export class CreateUserBatchEnrollmentInput {
  @Field()
  @IsUUID()
  user_id: string;

  @Field()
  @IsUUID()
  batch_id: string;

  @Field()
  @IsString()
  @Length(9, 9, {
    message: 'Academic year must be in format YYYY-YYYY (e.g., 2024-2025)',
  })
  academic_year: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsDateString()
  enrolled_at?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsEnum(['active', 'completed', 'dropped', 'transferred', 'suspended'])
  status?: string;
}

@InputType()
export class UpdateUserBatchEnrollmentInput {
  @Field({ nullable: true })
  @IsOptional()
  @IsEnum(['active', 'completed', 'dropped', 'transferred', 'suspended'])
  status?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsDateString()
  completed_at?: string;
}

@InputType()
export class BatchEnrollmentFilterInput {
  @Field({ nullable: true })
  @IsOptional()
  @IsUUID()
  batch_id?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsUUID()
  user_id?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  academic_year?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsEnum(['active', 'completed', 'dropped', 'transferred', 'suspended'])
  status?: string;
}
