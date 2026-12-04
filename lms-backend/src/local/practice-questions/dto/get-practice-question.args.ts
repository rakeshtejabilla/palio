import { ArgsType, Field, Int } from '@nestjs/graphql';
import { IsNotEmpty, IsPositive } from 'class-validator';

@ArgsType()
export class GetPracticeQuestionArgs {
  @Field(() => Int, {
    description: 'Deep topic ID to get practice questions from',
  })
  @IsNotEmpty({ message: 'Deep topic ID is required' })
  @IsPositive({ message: 'Deep topic ID must be a positive number' })
  deep_topic_id: number;
}
