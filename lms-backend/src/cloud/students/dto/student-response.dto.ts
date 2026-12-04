import { ObjectType, Field, ID } from '@nestjs/graphql';

@ObjectType()
export class PaginationMeta {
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
export class EnrolledDeepTopicDto {
  @Field(() => ID)
  deep_topic_id: number;

  @Field()
  deep_topic_name: string;
}

@ObjectType()
export class BatchEnrollmentDto {
  @Field(() => ID, { nullable: true })
  batch_id?: string;

  @Field({ nullable: true })
  batch_name?: string;

  @Field({ nullable: true })
  academic_year?: string;
}

@ObjectType()
export class StudentResponseDto {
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

  @Field(() => [BatchEnrollmentDto])
  batch_enrollments: BatchEnrollmentDto[];

  @Field({ nullable: true })
  school_name?: string;

  @Field(() => [EnrolledDeepTopicDto])
  enrolled_deep_topics: EnrolledDeepTopicDto[];
}

@ObjectType()
export class PaginatedStudentsResponse {
  @Field(() => [StudentResponseDto])
  data: StudentResponseDto[];

  @Field(() => PaginationMeta)
  meta: PaginationMeta;
}

@ObjectType()
export class FilterOption {
  @Field(() => ID)
  id: string;

  @Field()
  name: string;
}

@ObjectType()
export class StudentsFiltersResponse {
  @Field(() => [FilterOption])
  schools: FilterOption[];

  @Field(() => [FilterOption])
  batches: FilterOption[];

  @Field(() => [String])
  academicYears: string[];
}
