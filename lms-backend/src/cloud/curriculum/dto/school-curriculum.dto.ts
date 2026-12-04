import { Field, ID, Int, ObjectType } from '@nestjs/graphql';
import GraphQLJSON from 'graphql-type-json';

@ObjectType('SchoolCurriculumPracticeQuestion')
export class SchoolCurriculumPracticeQuestion {
  @Field(() => ID)
  id: number;

  @Field(() => Int)
  deep_topic_id: number;

  @Field(() => Int, { nullable: true })
  blooms_id?: number;

  @Field({ nullable: true })
  difficulty_level?: string;

  @Field()
  question: string;

  @Field(() => GraphQLJSON, { nullable: true })
  options?: any;

  @Field({ nullable: true })
  answer?: string;

  @Field({ nullable: true })
  solution?: string;

  @Field({ nullable: true })
  label1?: string;

  @Field({ nullable: true })
  label2?: string;
}

@ObjectType('SchoolCurriculumDeepTopic')
export class SchoolCurriculumDeepTopic {
  @Field(() => ID)
  id: number;

  @Field(() => Int)
  sub_topic_id: number;

  @Field()
  name: string;

  @Field({ nullable: true })
  simulation_url?: string;

  @Field(() => [SchoolCurriculumPracticeQuestion], { nullable: true })
  practiceQuestions?: SchoolCurriculumPracticeQuestion[];
}

@ObjectType('SchoolCurriculumSubTopic')
export class SchoolCurriculumSubTopic {
  @Field(() => ID)
  id: number;

  @Field(() => Int)
  topic_id: number;

  @Field()
  name: string;

  @Field(() => [SchoolCurriculumDeepTopic], { nullable: true })
  deepTopics?: SchoolCurriculumDeepTopic[];
}

@ObjectType('SchoolCurriculumTopic')
export class SchoolCurriculumTopic {
  @Field(() => ID)
  id: number;

  @Field(() => Int)
  subject_id: number;

  @Field()
  name: string;

  @Field(() => [SchoolCurriculumSubTopic], { nullable: true })
  subTopics?: SchoolCurriculumSubTopic[];
}

@ObjectType('SchoolCurriculumSubject')
export class SchoolCurriculumSubject {
  @Field(() => ID)
  id: number;

  @Field(() => Int)
  class_id: number;

  @Field()
  name: string;

  @Field(() => [SchoolCurriculumTopic], { nullable: true })
  topics?: SchoolCurriculumTopic[];
}

@ObjectType('SchoolCurriculumClass')
export class SchoolCurriculumClass {
  @Field(() => ID)
  id: number;

  @Field()
  name: string;

  @Field(() => [SchoolCurriculumSubject], { nullable: true })
  subjects?: SchoolCurriculumSubject[];
}

@ObjectType('SchoolAllocatedCurriculumResponse')
export class SchoolAllocatedCurriculumResponse {
  @Field()
  school_id: string;

  @Field()
  school_name: string;

  @Field(() => [SchoolCurriculumClass])
  classes: SchoolCurriculumClass[];

  @Field(() => Int)
  total_subjects: number;

  @Field(() => Int)
  total_questions: number;
}
