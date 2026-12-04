import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Field, ID, ObjectType } from '@nestjs/graphql';
import { User } from './user.entity';
import { School } from './school.entity';

@ObjectType('CloudUserClassEnrollment')
@Entity({ name: 'user_class_enrollment' })
export class UserClassEnrollment {
  @Field(() => ID)
  @PrimaryColumn({ name: 'enrollment_id', type: 'uuid' })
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
  @Column({ name: 'class_id', type: 'integer', nullable: true })
  class_id?: number;

  @Field({ nullable: true })
  @Column({ name: 'subject_id', type: 'integer', nullable: true })
  subject_id?: number;

  @Field({ nullable: true })
  @Column({ name: 'topic_id', type: 'integer', nullable: true })
  topic_id?: number;

  @Field({ nullable: true })
  @Column({ name: 'sub_topic_id', type: 'integer', nullable: true })
  sub_topic_id?: number;

  @Field({ nullable: true })
  @Column({ name: 'deep_topic_id', type: 'integer', nullable: true })
  deep_topic_id?: number;

  @Field({ nullable: true })
  @Column({ name: 'start_date', type: 'date', nullable: true })
  start_date?: Date;

  @Field({ nullable: true })
  @Column({ name: 'end_date', type: 'date', nullable: true })
  end_date?: Date;

  @Field()
  @Column({ name: 'is_current', type: 'boolean', default: true })
  is_current: boolean;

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

  @ManyToOne(() => User, (user) => user.enrollments, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @ManyToOne(() => School, (school) => school.enrollments, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'school_id' })
  school: School;
}
