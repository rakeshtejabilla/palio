import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Field, ID, ObjectType } from '@nestjs/graphql';
import { User } from './user.entity';
import { School } from './school.entity';
import { Class } from './class.entity';
import { Subject } from './subject.entity';
import { Topic } from './topic.entity';
import { SubTopic } from './sub-topic.entity';
import { DeepTopic } from './deep-topic.entity';

@ObjectType('LocalUserClassEnrollment')
@Entity({ name: 'user_class_enrollment' })
export class LocalUserClassEnrollment {
  @Field(() => ID)
  @PrimaryGeneratedColumn('uuid', { name: 'enrollment_id' })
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

  @Field()
  @Column({ name: 'class_id', type: 'integer' })
  class_id: number;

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

  // Relations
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

  @Field(() => Class, { nullable: true })
  @ManyToOne(() => Class, (classEntity) => classEntity.enrollments, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'class_id' })
  class: Class;

  @Field(() => Subject, { nullable: true })
  @ManyToOne(() => Subject, (subject) => subject.enrollments, {
    nullable: true,
  })
  @JoinColumn({ name: 'subject_id' })
  subject?: Subject;

  @Field(() => Topic, { nullable: true })
  @ManyToOne(() => Topic, (topic) => topic.enrollments, {
    nullable: true,
  })
  @JoinColumn({ name: 'topic_id' })
  topic?: Topic;

  @Field(() => SubTopic, { nullable: true })
  @ManyToOne(() => SubTopic, (subTopic) => subTopic.enrollments, {
    nullable: true,
  })
  @JoinColumn({ name: 'sub_topic_id' })
  subTopic?: SubTopic;

  @Field(() => DeepTopic, { nullable: true })
  @ManyToOne(() => DeepTopic, (deepTopic) => deepTopic.enrollments, {
    nullable: true,
  })
  @JoinColumn({ name: 'deep_topic_id' })
  deepTopic?: DeepTopic;
}
