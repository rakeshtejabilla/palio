import { InputType, Field, Int } from '@nestjs/graphql';
import { IsNotEmpty, IsUUID, IsInt } from 'class-validator';

@InputType()
export class UnassignDeepTopicToUserInput {
  @Field()
  @IsNotEmpty()
  @IsUUID()
  user_id: string;

  @Field(() => Int)
  @IsNotEmpty()
  @IsInt()
  deep_topic_id: number;
}
