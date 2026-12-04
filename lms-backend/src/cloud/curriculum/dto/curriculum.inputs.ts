import { Field, InputType, Int } from '@nestjs/graphql';
import { IsNotEmpty, IsString, IsOptional, IsInt, IsArray } from 'class-validator';
import GraphQLJSON from 'graphql-type-json';

@InputType()
export class CreateCloudClassInput {
  @Field()
  @IsString()
  @IsNotEmpty()
  name: string;
}

@InputType()
export class CreateCloudSubjectInput {
  @Field(() => Int)
  @IsInt()
  class_id: number;

  @Field()
  @IsString()
  @IsNotEmpty()
  name: string;
}

@InputType()
export class CreateCloudTopicInput {
  @Field(() => Int)
  @IsInt()
  subject_id: number;

  @Field()
  @IsString()
  @IsNotEmpty()
  name: string;
}

@InputType()
export class CreateCloudSubTopicInput {
  @Field(() => Int)
  @IsInt()
  topic_id: number;

  @Field()
  @IsString()
  @IsNotEmpty()
  name: string;
}

@InputType()
export class CreateCloudDeepTopicInput {
  @Field(() => Int)
  @IsInt()
  sub_topic_id: number;

  @Field()
  @IsString()
  @IsNotEmpty()
  name: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  simulation_url?: string;
}

@InputType()
export class CreateCloudPracticeQuestionInput {
  @Field(() => Int)
  @IsInt()
  deep_topic_id: number;

  @Field(() => Int, { nullable: true })
  @IsOptional()
  @IsInt()
  blooms_id?: number;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  difficulty_level?: string;

  @Field()
  @IsString()
  @IsNotEmpty()
  question: string;

  @Field(() => GraphQLJSON, { nullable: true })
  @IsOptional()
  options?: any;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  answer?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  solution?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  label1?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  label2?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  label3?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  label4?: string;
}

@InputType()
export class BulkCreateCloudPracticeQuestionsInput {
  @Field(() => [CreateCloudPracticeQuestionInput])
  @IsArray()
  questions: CreateCloudPracticeQuestionInput[];
}

@InputType()
export class AllocateSubjectsToSchoolInput {
  @Field()
  @IsString()
  @IsNotEmpty()
  school_id: string;

  @Field(() => [Int])
  @IsArray()
  subject_ids: number[];
}
