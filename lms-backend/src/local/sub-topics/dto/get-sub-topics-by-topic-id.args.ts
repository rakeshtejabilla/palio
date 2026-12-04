import { ArgsType, Field, Int } from '@nestjs/graphql';
import { IsInt, Min } from 'class-validator';

@ArgsType()
export class GetSubTopicsByTopicIdArgs {
  @Field(() => Int)
  @IsInt({ message: 'topic_id must be an integer' })
  @Min(1, { message: 'topic_id must be a positive integer' })
  topic_id: number;
}
