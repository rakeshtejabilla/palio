import { ArgsType, Field, Int } from '@nestjs/graphql';
import { IsInt, Min } from 'class-validator';

@ArgsType()
export class GetSubjectsByClassIdArgs {
  @Field(() => Int)
  @IsInt({ message: 'class_id must be an integer' })
  @Min(1, { message: 'class_id must be a positive integer' })
  class_id: number;
}
