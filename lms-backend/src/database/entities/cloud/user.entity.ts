import {
  Entity,
  Column,
  ManyToOne,
  OneToMany,
  JoinColumn,
  PrimaryGeneratedColumn,
  Index,
} from 'typeorm';
import { ObjectType, Field, ID } from '@nestjs/graphql';
import { School } from './school.entity';
import { Role } from './role.entity';
import { Batch } from './batch.entity';
import { UserClassEnrollment } from './user-class-enrollment.entity';
import { UserQuestionStats } from './user-question-stats.entity';
import { UserBatchEnrollment } from './user-batch-enrollment.entity';
import { UserDeepTopicSummary } from './user-deep-topic-summary.entity';

@ObjectType('CloudUser')
@Index('idx_cloud_users_updated_at', ['updated_at'])
@Index('idx_cloud_users_school_updated', ['school', 'updated_at'])
@Entity({ name: 'users' })
export class User {
  @Field(() => ID)
  @PrimaryGeneratedColumn('uuid')
  id: string; // UUID is a string, not number

  @Field()
  @Column({ unique: true })
  universal_id: string;

  @Field({ nullable: true })
  @Column({ unique: true, nullable: true })
  login_id?: string;

  @Field(() => School, { nullable: true })
  @ManyToOne(() => School)
  @JoinColumn({ name: 'school_id' })
  school: School;

  @Field(() => [UserBatchEnrollment], { nullable: true })
  @OneToMany(() => UserBatchEnrollment, (enrollment) => enrollment.user)
  batchEnrollments: UserBatchEnrollment[];

  @Field(() => Batch, { nullable: true })
  batch?: Batch;

  @Field(() => Role)
  @ManyToOne(() => Role)
  @JoinColumn({ name: 'role_id' })
  role: Role;

  @Field()
  @Column()
  email: string;

  @Field()
  @Column()
  first_name: string;

  @Field()
  @Column()
  last_name: string;

  @Field({ nullable: true })
  @Column({ type: 'varchar', nullable: true })
  phone_number?: string;

  @Column()
  password: string;

  @Field()
  @Column({ default: true })
  is_active: boolean;

  @Field()
  @Column({ default: false })
  is_verified: boolean;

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
  @OneToMany(() => UserClassEnrollment, (enrollment) => enrollment.user)
  enrollments: UserClassEnrollment[];

  @OneToMany(() => UserQuestionStats, (stats) => stats.user)
  questionStats: UserQuestionStats[];

  @OneToMany(() => UserDeepTopicSummary, (summary) => summary.user)
  deepTopicSummaries: UserDeepTopicSummary[];
}
