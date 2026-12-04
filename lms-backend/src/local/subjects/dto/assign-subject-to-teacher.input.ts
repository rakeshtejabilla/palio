import { InputType, Field, Int } from '@nestjs/graphql';
import {
  IsNotEmpty,
  IsUUID,
  IsArray,
  IsInt,
  ArrayMinSize,
} from 'class-validator';

@InputType()
export class AssignSubjectToTeacherInput {
  @Field()
  @IsNotEmpty()
  @IsUUID()
  user_id: string;

  @Field(() => [Int])
  @IsArray()
  @IsInt({ each: true })
  @ArrayMinSize(1, { message: 'At least one subject_id is required' })
  subject_ids: number[];
}
