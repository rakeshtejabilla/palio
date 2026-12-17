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
import { LocalUserClassEnrollment } from './user-class-enrollment.entity';
import { LocalUserQuestionStats } from './user-question-stats.entity';
import { LocalUserBatchEnrollment } from './user-batch-enrollment.entity';
import { LocalUserDeepTopicSummary } from './user-deep-topic-summary.entity';

@ObjectType('LocalUser')
@Index('idx_local_users_updated_at', ['updated_at'])
@Index('idx_local_users_school_updated', ['school', 'updated_at'])
@Entity({ name: 'users' })
export class User {
  @Field(() => ID)
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Field()
  @Column({ unique: true })
  universal_id: string;

  @Field({ nullable: true })
  @Column({ unique: true, nullable: true })
  login_id?: string;

  @Field(() => School, { nullable: false })
  @ManyToOne(() => School)
  @JoinColumn({ name: 'school_id' })
  school: School;

  @Field(() => [LocalUserBatchEnrollment], { nullable: true })
  @OneToMany(() => LocalUserBatchEnrollment, (enrollment) => enrollment.user)
  batchEnrollments: LocalUserBatchEnrollment[];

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

  @Field(() => [LocalUserClassEnrollment], { nullable: true })
  @OneToMany(() => LocalUserClassEnrollment, (enrollment) => enrollment.user)
  enrollments: LocalUserClassEnrollment[];

  @OneToMany(() => LocalUserQuestionStats, (stats) => stats.user)
  questionStats: LocalUserQuestionStats[];

  @OneToMany(() => LocalUserDeepTopicSummary, (summary) => summary.user)
  deepTopicSummaries: LocalUserDeepTopicSummary[];
}
