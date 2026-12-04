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
import { School } from './school.entity';

@ObjectType('CloudLLMAnalysisJob')
@Entity({ name: 'llm_analysis_jobs' })
@Index(['school_id'])
@Index(['status'])
@Index(['created_at'])
@Index(['redis_job_id'])
@Index(['school_id', 'status'])
@Index(['school_id', 'created_at'])
export class LLMAnalysisJob {
  @Field(() => ID)
  @PrimaryGeneratedColumn('uuid', { name: 'job_id' })
  id: string;

  @Field()
  @Column({ name: 'redis_job_id', type: 'varchar', nullable: false })
  redis_job_id: string;

  @Field()
  @Column({ name: 'school_id', type: 'uuid', nullable: false })
  school_id: string;

  @Field()
  @Column({ name: 'status', type: 'varchar', default: 'queued' })
  status: string; // queued, processing, completed, failed, retried

  @Field(() => Int)
  @Column({ name: 'affected_users', type: 'integer', default: 0 })
  affected_users: number;

  @Field(() => Int)
  @Column({ name: 'affected_topics', type: 'integer', default: 0 })
  affected_topics: number;

  @Field(() => Int)
  @Column({ name: 'summaries_created', type: 'integer', default: 0 })
  summaries_created: number;

  @Field(() => Int)
  @Column({ name: 'summaries_updated', type: 'integer', default: 0 })
  summaries_updated: number;

  @Field(() => Int, { nullable: true })
  @Column({ name: 'progress_percentage', type: 'integer', default: 0 })
  progress_percentage: number;

  @Field({ nullable: true })
  @Column({ name: 'error_message', type: 'text', nullable: true })
  error_message?: string;

  @Field(() => GraphQLJSON, { nullable: true })
  @Column({ name: 'error_details', type: 'jsonb', nullable: true })
  error_details?: any;

  @Field(() => GraphQLJSON, { nullable: true })
  @Column({ name: 'job_metadata', type: 'jsonb', nullable: true })
  job_metadata?: any; // Store original trigger parameters, batch info, etc.

  @Field(() => Int, { nullable: true })
  @Column({ name: 'processing_time_ms', type: 'integer', nullable: true })
  processing_time_ms?: number;

  @Field({ nullable: true })
  @Column({ name: 'started_at', type: 'timestamp', nullable: true })
  started_at?: Date;

  @Field({ nullable: true })
  @Column({ name: 'completed_at', type: 'timestamp', nullable: true })
  completed_at?: Date;

  @Field({ nullable: true })
  @Column({ name: 'failed_at', type: 'timestamp', nullable: true })
  failed_at?: Date;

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
  @ManyToOne(() => School, (school) => school.llmAnalysisJobs, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'school_id' })
  school: School;
}