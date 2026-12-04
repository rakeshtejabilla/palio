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
import { SubTopic } from './sub-topic.entity';
import { PracticeQuestion } from './practice-question.entity';
import { LocalUserQuestionStats } from './user-question-stats.entity';
import { LocalUserClassEnrollment } from './user-class-enrollment.entity';
import { LocalUserDeepTopicSummary } from './user-deep-topic-summary.entity';

@ObjectType('DeepTopic')
@Entity({ name: 'deep_topics' })
export class DeepTopic {
  @Field(() => ID, { name: 'deep_topic_id' })
  @PrimaryGeneratedColumn({ name: 'deep_topic_id' })
  id: number;

  @Field()
  @Column({ name: 'sub_topic_id', type: 'integer' })
  sub_topic_id: number;

  @Field()
  @Column({ type: 'varchar' })
  name: string;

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
  @Column({ name: 'simulation_url', type: 'varchar', nullable: true })
  simulation_url?: string;

  @Field({ nullable: true })
  @DeleteDateColumn({ name: 'deleted_at', type: 'timestamp', nullable: true })
  deleted_at?: Date;

  // Relations
  @ManyToOne(() => SubTopic, (subTopic) => subTopic.deepTopics, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'sub_topic_id' })
  subTopic: SubTopic;

  @OneToMany(() => PracticeQuestion, (question) => question.deepTopic)
  practiceQuestions: PracticeQuestion[];

  @OneToMany(() => LocalUserQuestionStats, (stats) => stats.deepTopic)
  userQuestionStats: LocalUserQuestionStats[];

  @OneToMany(
    () => LocalUserClassEnrollment,
    (enrollment) => enrollment.deepTopic,
  )
  enrollments: LocalUserClassEnrollment[];

  @OneToMany(() => LocalUserDeepTopicSummary, (summary) => summary.deepTopic)
  userSummaries: LocalUserDeepTopicSummary[];
}
