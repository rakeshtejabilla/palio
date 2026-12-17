import { ObjectType, Field, ID } from '@nestjs/graphql';

@ObjectType()
export class SimplifiedBatch {
  @Field(() => ID)
  id: string;

  @Field()
  name: string;

  @Field()
  created_at: Date;

  @Field()
  updated_at: Date;
}

@ObjectType()
export class SimplifiedBatchEnrollment {
  @Field(() => ID)
  id: string;

  @Field()
  academic_year: string;

  @Field()
  enrolled_at: Date;

  @Field({ nullable: true })
  completed_at?: Date;

  @Field()
  status: string;

  @Field()
  sync_status: string;

  @Field()
  created_at: Date;

  @Field()
  updated_at: Date;

  @Field({ nullable: true })
  deleted_at?: Date;

  @Field(() => SimplifiedBatch)
  batch: SimplifiedBatch;
}

// @ObjectType()
// export class SimplifiedEnrollment {
//   @Field(() => ID)
//   id: string;

//   @Field()
//   class_id: number;

//   @Field({ nullable: true })
//   subject_id?: number;

//   @Field({ nullable: true })
//   topic_id?: number;

//   @Field({ nullable: true })
//   sub_topic_id?: number;

//   @Field({ nullable: true })
//   deep_topic_id?: number;

//   @Field({ nullable: true })
//   start_date?: Date;

//   @Field({ nullable: true })
//   end_date?: Date;

//   @Field()
//   created_at: Date;

//   @Field()
//   updated_at: Date;

//   @Field({ nullable: true })
//   deleted_at?: Date;

//   @Field()
//   sync_status: string;
// }

@ObjectType()
export class SimplifiedSchool {
  @Field(() => ID)
  id: string;

  @Field()
  name: string;

  @Field()
  sync_status: string;

  @Field()
  created_at: Date;

  @Field()
  updated_at: Date;

  @Field({ nullable: true })
  deleted_at?: Date;
}

@ObjectType()
export class SimplifiedRole {
  @Field()
  id: number;

  @Field()
  name: string;

  @Field()
  sync_status: string;
}

@ObjectType()
export class LocalUsersResponse {
  @Field(() => ID)
  id: string;

  @Field()
  universal_id: string;

  @Field({ nullable: true })
  login_id?: string;

  @Field(() => SimplifiedSchool, { nullable: true })
  school?: SimplifiedSchool;

  @Field(() => [SimplifiedBatchEnrollment], { nullable: true })
  batchEnrollments?: SimplifiedBatchEnrollment[];

  @Field(() => SimplifiedRole)
  role: SimplifiedRole;

  @Field()
  email: string;

  @Field()
  first_name: string;

  @Field()
  last_name: string;

  @Field({ nullable: true })
  phone_number?: string;

  @Field()
  is_active: boolean;

  @Field()
  is_verified: boolean;

  @Field()
  sync_status: string;

  @Field()
  created_at: Date;

  @Field()
  updated_at: Date;

  @Field({ nullable: true })
  deleted_at?: Date;

  //   @Field(() => [SimplifiedEnrollment], { nullable: true })
  //   enrollments?: SimplifiedEnrollment[];
}
