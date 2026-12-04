import { InputType, Field, Int } from '@nestjs/graphql';
import { IsNotEmpty, IsUUID, IsInt, IsString } from 'class-validator';

@InputType()
export class UnassignDeepTopicToBatchInput {
  @Field()
  @IsNotEmpty()
  @IsUUID()
  batch_id: string;

  @Field(() => Int)
  @IsNotEmpty()
  @IsInt()
  deep_topic_id: number;

  @Field()
  @IsNotEmpty()
  @IsString()
  academic_year: string;
}
