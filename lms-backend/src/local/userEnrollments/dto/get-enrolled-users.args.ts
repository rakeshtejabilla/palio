import { ArgsType, Field, Int } from '@nestjs/graphql';

@ArgsType()
export class GetEnrolledUsersByClassIdArgs {
  @Field(() => Int)
  class_id: number;
}

@ArgsType()
export class GetEnrolledUsersBySubjectIdArgs {
  @Field(() => Int)
  subject_id: number;
}

@ArgsType()
export class GetEnrolledUsersByTopicIdArgs {
  @Field(() => Int)
  topic_id: number;
}

@ArgsType()
export class GetEnrolledUsersBySubTopicIdArgs {
  @Field(() => Int)
  sub_topic_id: number;
}

@ArgsType()
export class GetEnrolledUsersByDeepTopicIdArgs {
  @Field(() => Int)
  deep_topic_id: number;
}
