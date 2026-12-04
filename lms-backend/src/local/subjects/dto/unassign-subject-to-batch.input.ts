import { InputType, Field, Int } from '@nestjs/graphql';
import { IsNotEmpty, IsUUID, IsInt, IsString } from 'class-validator';

@InputType()
export class UnassignSubjectToBatchInput {
  @Field()
  @IsNotEmpty()
  @IsUUID()
  batch_id: string;

  @Field(() => Int)
  @IsNotEmpty()
  @IsInt()
  subject_id: number;

  @Field()
  @IsNotEmpty()
  @IsString()
  academic_year: string;
}
