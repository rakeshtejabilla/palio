import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Field, ID, Int, ObjectType } from '@nestjs/graphql';
import GraphQLJSON from 'graphql-type-json';
import { User } from './user.entity';
import { School } from './school.entity';
import { BloomsTaxonomy } from './blooms-taxonomy.entity';
import { DeepTopic } from './deep-topic.entity';
import { PracticeQuestion } from './practice-question.entity';
import { Batch } from './batch.entity';

@ObjectType('LocalUserQuestionStats')
@Entity({ name: 'user_question_stats' })
@Index(['school_id', 'sync_status'])
@Index(['user_id', 'deep_topic_id'])
@Index(['updated_at'])
@Index(['sync_status'])
@Index(['answered_at'])
@Index(['school_id', 'updated_at'])
export class LocalUserQuestionStats {
  @Field(() => ID)
  @PrimaryGeneratedColumn('uuid', { name: 'user_question_stats_id' })
  id: string;

  @Field()
  @Column({ nullable: false })
  universal_id: string;

  @Field()
  @Column({ name: 'user_id', type: 'uuid' })
  user_id: string;

  @Field()
  @Column({ name: 'school_id', type: 'uuid' })
  school_id: string;

  @Field({ nullable: true })
  @Column({ name: 'batch_id', type: 'uuid', nullable: true })
  batch_id?: string;

  @Field({ nullable: true })
  @Column({ name: 'blooms_id', type: 'integer', nullable: true })
  blooms_id?: number;

  @Field({ nullable: true })
  @Column({ name: 'deep_topic_id', type: 'integer', nullable: true })
  deep_topic_id?: number;

  @Field({ nullable: true })
  @Column({ name: 'practice_question_id', type: 'integer', nullable: true })
  practice_question_id?: number;

  @Field(() => GraphQLJSON, { nullable: true })
  @Column({ type: 'jsonb', nullable: true })
  metadata?: any;

  @Field({ nullable: true })
  @Column({ type: 'varchar', nullable: true })
  verdict?: string;

  @Field()
  @Column({ name: 'answered_at', type: 'timestamp', default: () => 'now()' })
  answered_at: Date;

  @Field(() => GraphQLJSON, { nullable: true })
  @Column({ type: 'jsonb', nullable: true })
  options?: any;

  @Field({ nullable: true })
  @Column({ type: 'varchar', nullable: true })
  answer?: string;

  @Field({ nullable: true })
  @Column({ name: 'selected_answer', type: 'varchar', nullable: true })
  selected_answer?: string;

  @Field({ nullable: true })
  @Column({ type: 'varchar', nullable: true })
  solution?: string;

  @Field(() => Int, { nullable: true })
  @Column({ name: 'time_taken', type: 'integer', nullable: true })
  time_taken?: number;

  // PracticeQuestion fields
  @Field({ nullable: true })
  @Column({ type: 'varchar', nullable: true })
  question?: string;

  @Field({ nullable: true })
  @Column({ type: 'varchar', nullable: true })
  label1?: string;

  @Field({ nullable: true })
  @Column({ type: 'varchar', nullable: true })
  label2?: string;

  @Field({ nullable: true })
  @Column({ type: 'varchar', nullable: true })
  label3?: string;

  @Field({ nullable: true })
  @Column({ type: 'varchar', nullable: true })
  label4?: string;

  // DeepTopic field
  @Field({ nullable: true })
  @Column({ type: 'varchar', nullable: true })
  deep_topic_name?: string;

  @Field()
  @CreateDateColumn({
    name: 'created_at',
    type: 'timestamp',
    default: () => 'NOW()',
  })
  created_at: Date;

  @Field()
  @UpdateDateColumn({
    name: 'updated_at',
    type: 'timestamp',
    default: () => 'NOW()',
  })
  updated_at: Date;

  @Field({ nullable: true })
  @DeleteDateColumn({ name: 'deleted_at', type: 'timestamp', nullable: true })
  deleted_at?: Date;

  @Field()
  @Column({ name: 'sync_status', type: 'varchar', default: 'pending' })
  sync_status: string;

  // Relations
  @ManyToOne(() => User, (user) => user.questionStats, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @ManyToOne(() => School, (school) => school.userQuestionStats, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'school_id' })
  school: School;

  @ManyToOne(() => Batch, { nullable: true })
  @JoinColumn({ name: 'batch_id' })
  batch?: Batch;

  @ManyToOne(
    () => BloomsTaxonomy,
    (bloomsTaxonomy) => bloomsTaxonomy.userQuestionStats,
    { nullable: true },
  )
  @JoinColumn({ name: 'blooms_id' })
  bloomsTaxonomy?: BloomsTaxonomy;

  @ManyToOne(() => DeepTopic, (deepTopic) => deepTopic.userQuestionStats, {
    nullable: true,
  })
  @JoinColumn({ name: 'deep_topic_id' })
  deepTopic?: DeepTopic;

  @ManyToOne(
    () => PracticeQuestion,
    (practiceQuestion) => practiceQuestion.userQuestionStats,
    { nullable: true },
  )
  @JoinColumn({ name: 'practice_question_id' })
  practiceQuestion?: PracticeQuestion;
}
