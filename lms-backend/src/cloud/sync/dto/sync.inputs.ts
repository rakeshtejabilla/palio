import { InputType, Field, ObjectType, Int } from '@nestjs/graphql';
import { IsString, IsOptional, IsArray, IsBoolean, IsNumber } from 'class-validator';
import GraphQLJSON from 'graphql-type-json';

// ─── Generic sync response ─────────────────────────────────────────────────────

@ObjectType()
export class SyncPushResponse {
  @Field()
  success: boolean;

  @Field(() => Int)
  processedCount: number;

  @Field(() => Int)
  failedCount: number;

  @Field(() => [String])
  errors: string[];

  @Field({ nullable: true })
  message?: string;
}

@InputType()
export class PulledRecordInput {
  @Field()
  id: string; // universal_id for USERS

  @Field()
  updated_at: Date;
}

// ─── School pull ───────────────────────────────────────────────────────────────

@ObjectType()
export class CloudSchoolPayload {
  @Field()
  id: string;

  @Field()
  name: string;

  @Field({ nullable: true })
  school_code?: string;

  @Field({ nullable: true })
  sync_status?: string;

  @Field({ nullable: true })
  created_at?: Date;

  @Field({ nullable: true })
  updated_at?: Date;
}

@ObjectType()
export class PullSchoolResponse {
  @Field({ nullable: true })
  school?: CloudSchoolPayload;

  @Field()
  found: boolean;
}

// ─── User push/pull ────────────────────────────────────────────────────────────

@InputType()
export class PushUserRecord {
  @Field()
  universal_id: string;

  @Field({ nullable: true })
  login_id?: string;

  @Field()
  email: string;

  @Field({ nullable: true })
  first_name?: string;

  @Field({ nullable: true })
  last_name?: string;

  @Field({ nullable: true })
  phone_number?: string;

  @Field({ nullable: true })
  password?: string;

  @Field({ nullable: true })
  is_active?: boolean;

  @Field({ nullable: true })
  is_verified?: boolean;

  @Field({ nullable: true })
  role_name?: string;

  @Field({ nullable: true })
  school_id?: string;

  @Field({ nullable: true })
  updated_at?: Date;

  @Field({ nullable: true })
  created_at?: Date;
}

@ObjectType()
export class CloudUserPayload {
  @Field()
  cloud_id: string;

  @Field()
  universal_id: string;

  @Field({ nullable: true })
  login_id?: string;

  @Field()
  email: string;

  @Field({ nullable: true })
  first_name?: string;

  @Field({ nullable: true })
  last_name?: string;

  @Field({ nullable: true })
  phone_number?: string;

  @Field({ nullable: true })
  password?: string;

  @Field({ nullable: true })
  is_active?: boolean;

  @Field({ nullable: true })
  is_verified?: boolean;

  @Field({ nullable: true })
  role_name?: string;

  @Field({ nullable: true })
  school_id?: string;

  @Field({ nullable: true })
  sync_status?: string;

  @Field({ nullable: true })
  updated_at?: Date;

  @Field({ nullable: true })
  created_at?: Date;
}

@ObjectType()
export class PullUsersResponse {
  @Field(() => [CloudUserPayload])
  users: CloudUserPayload[];

  @Field(() => Int)
  total: number;
}

// ─── Batch push ────────────────────────────────────────────────────────────────

@InputType()
export class PushBatchRecord {
  @Field()
  id: string; // local batch id — reused as cloud id

  @Field()
  universal_id: string;

  @Field()
  name: string;

  @Field()
  school_id: string;

  @Field({ nullable: true })
  academic_year?: string;

  @Field({ nullable: true })
  updated_at?: Date;

  @Field({ nullable: true })
  created_at?: Date;

  @Field({ nullable: true })
  deleted_at?: Date;
}

// ─── User Batch Enrollment push ────────────────────────────────────────────────

@InputType()
export class PushUserBatchEnrollmentRecord {
  @Field()
  id: string;

  @Field({ nullable: true })
  universal_id?: string;

  @Field()
  user_universal_id: string; // resolved to cloud user_id on the server

  @Field()
  batch_universal_id: string; // resolved to cloud batch_id on the server

  @Field()
  school_id: string;

  @Field({ nullable: true })
  academic_year?: string;

  @Field({ nullable: true })
  status?: string;

  @Field({ nullable: true })
  enrolled_at?: Date;

  @Field({ nullable: true })
  completed_at?: Date;

  @Field({ nullable: true })
  updated_at?: Date;

  @Field({ nullable: true })
  created_at?: Date;
}

// ─── User Class Enrollment push ────────────────────────────────────────────────

@InputType()
export class PushUserClassEnrollmentRecord {
  @Field()
  id: string;

  @Field({ nullable: true })
  universal_id?: string;

  @Field()
  user_universal_id: string;

  @Field()
  school_id: string;

  @Field({ nullable: true })
  class_id?: number;

  @Field({ nullable: true })
  subject_id?: number;

  @Field({ nullable: true })
  topic_id?: number;

  @Field({ nullable: true })
  sub_topic_id?: number;

  @Field({ nullable: true })
  deep_topic_id?: number;

  @Field({ nullable: true })
  start_date?: Date;

  @Field({ nullable: true })
  end_date?: Date;

  @Field({ nullable: true })
  is_current?: boolean;

  @Field({ nullable: true })
  updated_at?: Date;

  @Field({ nullable: true })
  created_at?: Date;
}

// ─── User Question Stats push ──────────────────────────────────────────────────

@InputType()
export class PushUserQuestionStatRecord {
  @Field()
  id: string;

  @Field()
  universal_id: string;

  @Field()
  user_universal_id: string;

  @Field()
  school_id: string;

  @Field({ nullable: true })
  batch_id?: string;

  @Field({ nullable: true })
  blooms_id?: number;

  @Field({ nullable: true })
  deep_topic_id?: number;

  @Field({ nullable: true })
  practice_question_id?: number;

  @Field(() => GraphQLJSON, { nullable: true })
  metadata?: any;

  @Field({ nullable: true })
  verdict?: string;

  @Field({ nullable: true })
  answered_at?: Date;

  @Field(() => GraphQLJSON, { nullable: true })
  options?: any;

  @Field({ nullable: true })
  answer?: string;

  @Field({ nullable: true })
  selected_answer?: string;

  @Field({ nullable: true })
  solution?: string;

  @Field(() => Int, { nullable: true })
  time_taken?: number;

  @Field({ nullable: true })
  question?: string;

  @Field({ nullable: true })
  label1?: string;

  @Field({ nullable: true })
  label2?: string;

  @Field({ nullable: true })
  label3?: string;

  @Field({ nullable: true })
  label4?: string;

  @Field({ nullable: true })
  deep_topic_name?: string;

  @Field({ nullable: true })
  updated_at?: Date;

  @Field({ nullable: true })
  created_at?: Date;
}

// ─── Deep Topic Summary pull ───────────────────────────────────────────────────

@ObjectType()
export class CloudDeepTopicSummaryPayload {
  @Field()
  id: string;

  @Field({ nullable: true })
  universal_id?: string;

  @Field()
  user_universal_id: string;

  @Field()
  school_id: string;

  @Field({ nullable: true })
  deep_topic_id?: number;

  @Field({ nullable: true })
  deep_topic_name?: string;

  @Field({ nullable: true })
  summary?: string;

  // jsonb columns holding objects, so they need the JSON scalar (String/Float
  // made the whole syncPullDeepTopicSummaries query fail).
  @Field(() => GraphQLJSON, { nullable: true })
  verdict_summary?: any;

  @Field(() => GraphQLJSON, { nullable: true })
  verdict_score?: any;

  @Field({ nullable: true })
  sync_status?: string;

  @Field({ nullable: true })
  updated_at?: Date;

  @Field({ nullable: true })
  created_at?: Date;
}

@ObjectType()
export class PullDeepTopicSummaryResponse {
  @Field(() => [CloudDeepTopicSummaryPayload])
  summaries: CloudDeepTopicSummaryPayload[];

  @Field(() => Int)
  total: number;
}

// ─── Curriculum pull ───────────────────────────────────────────────────────────

@ObjectType()
export class CloudPracticeQuestionPayload {
  @Field()
  id: number;

  @Field({ nullable: true })
  question?: string;

  @Field(() => GraphQLJSON, { nullable: true })
  options?: any;

  @Field({ nullable: true })
  answer?: string;

  @Field({ nullable: true })
  solution?: string;

  @Field({ nullable: true })
  difficulty_level?: string;

  @Field({ nullable: true })
  blooms_id?: number;

  @Field({ nullable: true })
  label1?: string;

  @Field({ nullable: true })
  label2?: string;
}

@ObjectType()
export class CloudDeepTopicPayload {
  @Field()
  id: number;

  @Field()
  name: string;

  @Field({ nullable: true })
  simulation_url?: string;

  @Field(() => [CloudPracticeQuestionPayload], { nullable: true })
  practiceQuestions?: CloudPracticeQuestionPayload[];
}

@ObjectType()
export class CloudSubTopicPayload {
  @Field()
  id: number;

  @Field()
  name: string;

  @Field(() => [CloudDeepTopicPayload], { nullable: true })
  deepTopics?: CloudDeepTopicPayload[];
}

@ObjectType()
export class CloudTopicPayload {
  @Field()
  id: number;

  @Field()
  name: string;

  @Field(() => [CloudSubTopicPayload], { nullable: true })
  subTopics?: CloudSubTopicPayload[];
}

@ObjectType()
export class CloudClassPayload {
  @Field()
  id: number;

  @Field()
  name: string;
}

@ObjectType()
export class CloudSubjectPayload {
  @Field()
  id: number;

  @Field()
  name: string;

  @Field({ nullable: true })
  pdf_url?: string;

  @Field({ nullable: true })
  class_id?: number;

  @Field(() => CloudClassPayload, { nullable: true })
  class?: CloudClassPayload;

  @Field(() => [CloudTopicPayload], { nullable: true })
  topics?: CloudTopicPayload[];
}

@ObjectType()
export class PullCurriculumResponse {
  @Field(() => [CloudClassPayload], { nullable: true })
  classes?: CloudClassPayload[];

  @Field(() => [CloudSubjectPayload])
  subjects: CloudSubjectPayload[];

  @Field(() => Int)
  totalSubjects: number;

  @Field(() => Int)
  totalTopics: number;
}

// ─── Batch pull ────────────────────────────────────────────────────────────────

@ObjectType()
export class CloudBatchPayload {
  @Field()
  id: string;

  @Field()
  universal_id: string;

  @Field()
  name: string;

  @Field()
  school_id: string;

  @Field({ nullable: true })
  sync_status?: string;

  @Field({ nullable: true })
  created_at?: Date;

  @Field({ nullable: true })
  updated_at?: Date;

  @Field({ nullable: true })
  deleted_at?: Date;
}

@ObjectType()
export class PullBatchesResponse {
  @Field(() => [CloudBatchPayload])
  batches: CloudBatchPayload[];

  @Field(() => Int)
  total: number;
}

// ─── User Batch Enrollment pull ────────────────────────────────────────────────

@ObjectType()
export class CloudUserBatchEnrollmentPayload {
  @Field()
  id: string;

  @Field({ nullable: true })
  universal_id?: string;

  @Field()
  user_universal_id: string;

  @Field()
  batch_universal_id: string;

  @Field()
  school_id: string;

  @Field({ nullable: true })
  academic_year?: string;

  @Field({ nullable: true })
  status?: string;

  @Field({ nullable: true })
  enrolled_at?: Date;

  @Field({ nullable: true })
  completed_at?: Date;

  @Field({ nullable: true })
  created_at?: Date;

  @Field({ nullable: true })
  updated_at?: Date;
}

@ObjectType()
export class PullUserBatchEnrollmentsResponse {
  @Field(() => [CloudUserBatchEnrollmentPayload])
  enrollments: CloudUserBatchEnrollmentPayload[];

  @Field(() => Int)
  total: number;
}

// ─── User Class Enrollment pull ────────────────────────────────────────────────

@ObjectType()
export class CloudUserClassEnrollmentPayload {
  @Field()
  id: string;

  @Field({ nullable: true })
  universal_id?: string;

  @Field()
  user_universal_id: string;

  @Field()
  school_id: string;

  @Field({ nullable: true })
  class_id?: number;

  @Field({ nullable: true })
  class_name?: string;

  @Field({ nullable: true })
  subject_id?: number;

  @Field({ nullable: true })
  subject_name?: string;

  @Field({ nullable: true })
  topic_id?: number;

  @Field({ nullable: true })
  sub_topic_id?: number;

  @Field({ nullable: true })
  deep_topic_id?: number;

  @Field({ nullable: true })
  start_date?: Date;

  @Field({ nullable: true })
  end_date?: Date;

  @Field({ nullable: true })
  is_current?: boolean;

  @Field({ nullable: true })
  created_at?: Date;

  @Field({ nullable: true })
  updated_at?: Date;
}

@ObjectType()
export class PullUserClassEnrollmentsResponse {
  @Field(() => [CloudUserClassEnrollmentPayload])
  enrollments: CloudUserClassEnrollmentPayload[];

  @Field(() => Int)
  total: number;
}

// ─── User Question Stats pull ──────────────────────────────────────────────────

@ObjectType()
export class CloudUserQuestionStatPayload {
  @Field()
  id: string;

  @Field()
  universal_id: string;

  @Field()
  user_universal_id: string;

  @Field()
  school_id: string;

  @Field({ nullable: true })
  batch_id?: string;

  @Field({ nullable: true })
  blooms_id?: number;

  @Field({ nullable: true })
  deep_topic_id?: number;

  @Field({ nullable: true })
  practice_question_id?: number;

  @Field(() => GraphQLJSON, { nullable: true })
  metadata?: any;

  @Field({ nullable: true })
  verdict?: string;

  @Field({ nullable: true })
  answered_at?: Date;

  @Field(() => GraphQLJSON, { nullable: true })
  options?: any;

  @Field({ nullable: true })
  answer?: string;

  @Field({ nullable: true })
  selected_answer?: string;

  @Field({ nullable: true })
  solution?: string;

  @Field(() => Int, { nullable: true })
  time_taken?: number;

  @Field({ nullable: true })
  question?: string;

  @Field({ nullable: true })
  label1?: string;

  @Field({ nullable: true })
  label2?: string;

  @Field({ nullable: true })
  label3?: string;

  @Field({ nullable: true })
  label4?: string;

  @Field({ nullable: true })
  deep_topic_name?: string;

  @Field({ nullable: true })
  created_at?: Date;

  @Field({ nullable: true })
  updated_at?: Date;
}

@ObjectType()
export class PullUserQuestionStatsResponse {
  @Field(() => [CloudUserQuestionStatPayload])
  stats: CloudUserQuestionStatPayload[];

  @Field(() => Int)
  total: number;
}
