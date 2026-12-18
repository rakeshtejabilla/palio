import { Entity, Column, PrimaryColumn, OneToMany } from 'typeorm';
import { ObjectType, Field, ID } from '@nestjs/graphql';
import { LocalUserClassEnrollment } from './user-class-enrollment.entity';
import { LocalUserQuestionStats } from './user-question-stats.entity';
import { LocalUserDeepTopicSummary } from './user-deep-topic-summary.entity';
import { Class } from './class.entity';
import { Batch } from './batch.entity';

@ObjectType('LocalSchool')
@Entity({ name: 'schools' })
export class School {
  @Field(() => ID)
  @PrimaryColumn('uuid')
  id: string;

  @Field()
  @Column()
  name: string;

  @Field({ nullable: true })
  @Column({ unique: true, nullable: true })
  school_code?: string;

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

  // Relations to new entities
  @OneToMany(() => Class, (classEntity) => classEntity.school)
  classes: Class[];

  @OneToMany(() => LocalUserClassEnrollment, (enrollment) => enrollment.school)
  enrollments: LocalUserClassEnrollment[];

  @OneToMany(() => LocalUserQuestionStats, (stats) => stats.school)
  userQuestionStats: LocalUserQuestionStats[];

  @OneToMany(() => LocalUserDeepTopicSummary, (summary) => summary.school)
  userDeepTopicSummaries: LocalUserDeepTopicSummary[];

  @OneToMany(() => Batch, (batch) => batch.school)
  batches: Batch[];
}
