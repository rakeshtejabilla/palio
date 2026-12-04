import { ObjectType, Field, ID } from '@nestjs/graphql';

@ObjectType()
export class LocalPaginationMeta {
  @Field()
  page: number;

  @Field()
  limit: number;

  @Field()
  total_pages: number;

  @Field()
  total_count: number;
}

@ObjectType()
export class LocalEnrolledDeepTopicDto {
  @Field(() => ID)
  deep_topic_id: number;

  @Field()
  deep_topic_name: string;
}

@ObjectType()
export class LocalBatchEnrollmentDto {
  @Field(() => ID, { nullable: true })
  batch_id?: string;

  @Field({ nullable: true })
  batch_name?: string;

  @Field({ nullable: true })
  academic_year?: string;
}

@ObjectType()
export class LocalStudentResponseDto {
  @Field(() => ID)
  id: string;

  @Field()
  universal_id: string;

  @Field()
  first_name: string;

  @Field()
  last_name: string;

  @Field()
  email: string;

  @Field(() => [LocalBatchEnrollmentDto])
  batch_enrollments: LocalBatchEnrollmentDto[];

  @Field({ nullable: true })
  school_name?: string;

  @Field(() => [LocalEnrolledDeepTopicDto])
  enrolled_deep_topics: LocalEnrolledDeepTopicDto[];
}

@ObjectType()
export class LocalPaginatedStudentsResponse {
  @Field(() => [LocalStudentResponseDto])
  data: LocalStudentResponseDto[];

  @Field(() => LocalPaginationMeta)
  meta: LocalPaginationMeta;
}

@ObjectType()
export class LocalFilterOption {
  @Field(() => ID)
  id: string;

  @Field()
  name: string;
}

@ObjectType()
export class LocalStudentsFiltersResponse {
  @Field(() => [LocalFilterOption])
  schools: LocalFilterOption[];

  @Field(() => [LocalFilterOption])
  batches: LocalFilterOption[];

  @Field(() => [String])
  academicYears: string[];
}