import { InputType, Field, Int } from '@nestjs/graphql';
import { IsNotEmpty, IsUUID, IsInt } from 'class-validator';

@InputType()
export class AssignTopicToUserInput {
  @Field()
  @IsNotEmpty()
  @IsUUID()
  user_id: string;

  @Field(() => Int)
  @IsNotEmpty()
  @IsInt()
  topic_id: number;
}
