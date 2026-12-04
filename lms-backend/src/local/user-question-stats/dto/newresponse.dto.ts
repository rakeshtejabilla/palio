// import { ObjectType, Field, Int } from '@nestjs/graphql';
// import GraphQLJSON from 'graphql-type-json';

// @ObjectType()
// export class LabelCountDto {
//   @Field(() => Int)
//   success: number;

//   @Field(() => Int)
//   failed: number;
// }

// @ObjectType()
// export class VerdictSummaryDto {
//   @Field(() => Int)
//   total_right_count: number;

//   @Field(() => Int)
//   total_wrong_count: number;
// }

// @ObjectType()
// export class SubmissionDto {
//   @Field()
//   deep_topic_id: number;

//   @Field()
//   deep_topic_name: string;

//   @Field(() => GraphQLJSON)
//   learning_profile: any; // { blooms_level_name: { [bloomName]: { [labelName]: LabelCountDto } } }

//   @Field(() => VerdictSummaryDto)
//   verdicts_summary: VerdictSummaryDto;
// }

// @ObjectType()
// export class UserSubmissionsDto {
//   @Field()
//   user_id: string;

//   @Field()
//   universal_id: string;

//   @Field(() => [SubmissionDto])
//   submissions: SubmissionDto[];
// }

// @ObjectType()
// export class LocalUsersSubmissionsRootDto {
//   @Field(() => [UserSubmissionsDto])
//   localUsersSubmissions: UserSubmissionsDto[];
// }

// src/modules/user-question-stats/dto/response.dto.ts
import { ObjectType, Field, Int } from '@nestjs/graphql';
import GraphQLJSON from 'graphql-type-json';

@ObjectType()
export class LabelCountDto {
  @Field(() => Int)
  success: number;

  @Field(() => Int)
  failed: number;
}

@ObjectType()
export class VerdictSummaryDto {
  @Field(() => Int)
  total_right_count: number;

  @Field(() => Int)
  total_wrong_count: number;
}

@ObjectType()
export class SubmissionDto {
  @Field()
  deep_topic_id: number;

  @Field()
  deep_topic_name: string;

  // ✅ renamed field to match service
  @Field(() => GraphQLJSON, { nullable: true })
  blooms_levels: any;

  @Field(() => VerdictSummaryDto)
  verdicts_summary: VerdictSummaryDto;
}

@ObjectType()
export class UserSubmissionsDto {
  @Field()
  user_id: string;

  @Field()
  universal_id: string;

  @Field(() => [SubmissionDto])
  submissions: SubmissionDto[];
}
