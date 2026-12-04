import { InputType, Field } from '@nestjs/graphql';
import { IsNotEmpty, IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { SubmitAnswerInputData } from './submit-answer-input-data.input';
import { E_Verdict } from '../enums/verdict.enum';

@InputType()
export class SubmitAnswersInput {
  @Field(() => E_Verdict)
  @IsNotEmpty({ message: 'Verdict is required' })
  verdict: E_Verdict;

  @Field(() => [SubmitAnswerInputData])
  @IsArray({ message: 'Input data must be an array' })
  @ValidateNested({ each: true })
  @Type(() => SubmitAnswerInputData)
  inputData: SubmitAnswerInputData[];
}
