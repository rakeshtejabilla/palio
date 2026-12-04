import { InputType, Field, ID, Int } from '@nestjs/graphql';
import { IsArray, ArrayMinSize, IsInt, Min } from 'class-validator';
import { Type } from 'class-transformer';

@InputType()
export class AssignClassesToBatchInput {
  @Field(() => ID)
  batch_id: string;

  @Field(() => [Int])
  @IsArray({ message: 'class_ids must be an array' })
  @ArrayMinSize(1, { message: 'At least one class_id must be provided' })
  @IsInt({ each: true, message: 'Each class_id must be an integer' })
  @Min(1, { each: true, message: 'Each class_id must be a positive integer' })
  @Type(() => Number)
  class_ids: number[];
}
