import { InputType, Field, Int } from '@nestjs/graphql';
import { IsNotEmpty, IsUUID, IsInt } from 'class-validator';

@InputType()
export class UnassignSubjectToUserInput {
  @Field()
  @IsNotEmpty()
  @IsUUID()
  user_id: string;

  @Field(() => Int)
  @IsNotEmpty()
  @IsInt()
  subject_id: number;
}
