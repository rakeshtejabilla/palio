import { InputType, Field, Int } from '@nestjs/graphql';
import { IsNotEmpty, IsOptional, IsPositive } from 'class-validator';
import GraphQLJSON from 'graphql-type-json';

@InputType()
export class SubmitAnswerInputData {
  @Field(() => Int)
  @IsNotEmpty({ message: 'Deep topic ID is required' })
  @IsPositive({ message: 'Deep topic ID must be a positive number' })
  deep_topic_id: number;

  @Field(() => Int)
  @IsNotEmpty({ message: 'Time taken is required' })
  @IsPositive({ message: 'Time taken must be a positive number' })
  time_taken: number;

  @Field(() => Int, { nullable: true })
  @IsOptional()
  @IsPositive({ message: 'Blooms ID must be a positive number' })
  blooms_id?: number;

  @Field(() => Int)
  @IsNotEmpty({ message: 'Practice question ID is required' })
  @IsPositive({ message: 'Practice question ID must be a positive number' })
  practice_question_id: number;

  @Field(() => GraphQLJSON, { nullable: true })
  @IsOptional()
  options?: any;

  @Field()
  @IsNotEmpty({ message: 'Answer is required' })
  answer: string;

  @Field({ nullable: true })
  @IsOptional()
  selected_answer?: string;

  @Field({ nullable: true })
  @IsOptional()
  solution?: string;
}
