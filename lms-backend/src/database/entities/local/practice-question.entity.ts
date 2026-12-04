import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Field, ID, ObjectType } from '@nestjs/graphql';
import GraphQLJSON from 'graphql-type-json';
import { DeepTopic } from './deep-topic.entity';
import { BloomsTaxonomy } from './blooms-taxonomy.entity';
import { LocalUserQuestionStats } from './user-question-stats.entity';

@ObjectType('PracticeQuestion')
@Entity({ name: 'practice_questions' })
export class PracticeQuestion {
  @Field(() => ID, { name: 'practice_question_id' })
  @PrimaryGeneratedColumn({ name: 'practice_question_id' })
  id: number;

  @Field()
  @Column({ name: 'deep_topic_id', type: 'integer' })
  deep_topic_id: number;

  @Field({ nullable: true })
  @Column({ name: 'blooms_id', type: 'integer', nullable: true })
  blooms_id?: number;

  @Field({ nullable: true })
  @Column({ name: 'difficulty_level', type: 'varchar', nullable: true })
  difficulty_level?: string;

  @Field()
  @Column({ type: 'varchar' })
  question: string;

  @Field(() => GraphQLJSON, { nullable: true })
  @Column({ type: 'jsonb', nullable: true })
  metadata?: any;

  @Field(() => GraphQLJSON, { nullable: true })
  @Column({ type: 'jsonb', nullable: true })
  options?: any;

  @Field({ nullable: true })
  @Column({ type: 'varchar', nullable: true })
  answer?: string;

  @Field({ nullable: true })
  @Column({ type: 'varchar', nullable: true })
  solution?: string;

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

  // Relations
  @ManyToOne(() => DeepTopic, (deepTopic) => deepTopic.practiceQuestions, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'deep_topic_id' })
  deepTopic: DeepTopic;

  @ManyToOne(
    () => BloomsTaxonomy,
    (bloomsTaxonomy) => bloomsTaxonomy.practiceQuestions,
    { nullable: true },
  )
  @JoinColumn({ name: 'blooms_id' })
  bloomsTaxonomy?: BloomsTaxonomy;

  @OneToMany(() => LocalUserQuestionStats, (stats) => stats.practiceQuestion)
  userQuestionStats: LocalUserQuestionStats[];
}
