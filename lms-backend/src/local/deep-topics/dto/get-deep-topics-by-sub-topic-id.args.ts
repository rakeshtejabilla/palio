import { ArgsType, Field, Int } from '@nestjs/graphql';
import { IsInt, Min } from 'class-validator';

@ArgsType()
export class GetDeepTopicsBySubTopicIdArgs {
  @Field(() => Int)
  @IsInt({ message: 'sub_topic_id must be an integer' })
  @Min(1, { message: 'sub_topic_id must be a positive integer' })
  sub_topic_id: number;
}
