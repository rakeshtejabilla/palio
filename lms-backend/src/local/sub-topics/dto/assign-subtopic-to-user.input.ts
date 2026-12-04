import { InputType, Field, Int } from '@nestjs/graphql';
import { IsNotEmpty, IsUUID, IsInt } from 'class-validator';

@InputType()
export class AssignSubTopicToUserInput {
  @Field()
  @IsNotEmpty()
  @IsUUID()
  user_id: string;

  @Field(() => Int)
  @IsNotEmpty()
  @IsInt()
  sub_topic_id: number;
}
