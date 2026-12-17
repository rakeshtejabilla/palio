import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { ObjectType, Field, ID } from '@nestjs/graphql';
import { UserClassEnrollment } from './user-class-enrollment.entity';
import { UserQuestionStats } from './user-question-stats.entity';
import { UserDeepTopicSummary } from './user-deep-topic-summary.entity';
import { LLMAnalysisJob } from './llm-analysis-job.entity';
import { Batch } from './batch.entity';

@ObjectType('CloudSchool')
@Entity({ name: 'schools' })
export class School {
  @Field(() => ID)
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Field()
  @Column()
  name: string;

  @Field({ nullable: true })
  @Column({ unique: true, nullable: true })
  school_code?: string;

  // true: the school has no local server and is managed entirely on the cloud
  @Field()
  @Column({ type: 'boolean', default: false })
  cloud_only: boolean;

  @Field()
  @Column({ type: 'varchar', default: 'pending' })
  sync_status: string;

  @Field()
  @Column({ type: 'timestamp', default: () => 'NOW()' })
  created_at: Date;

  @Field()
  @Column({ type: 'timestamp', default: () => 'NOW()' })
  updated_at: Date;

  @Field({ nullable: true })
  @Column({ nullable: true })
  deleted_at?: Date;

  // Relations
  @OneToMany(() => UserClassEnrollment, (enrollment) => enrollment.school)
  enrollments: UserClassEnrollment[];

  @OneToMany(() => UserQuestionStats, (stats) => stats.school)
  userQuestionStats: UserQuestionStats[];

  @OneToMany(() => UserDeepTopicSummary, (summary) => summary.school)
  userDeepTopicSummaries: UserDeepTopicSummary[];

  @OneToMany(() => LLMAnalysisJob, (job) => job.school)
  llmAnalysisJobs: LLMAnalysisJob[];

  @OneToMany(() => Batch, (batch) => batch.school)
  batches: Batch[];
}
