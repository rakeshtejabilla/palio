import { ArgsType, Field, Int } from '@nestjs/graphql';
import { IsInt, Min } from 'class-validator';

@ArgsType()
export class GetTopicsBySubjectIdArgs {
  @Field(() => Int)
  @IsInt({ message: 'subject_id must be an integer' })
  @Min(1, { message: 'subject_id must be a positive integer' })
  subject_id: number;
}
