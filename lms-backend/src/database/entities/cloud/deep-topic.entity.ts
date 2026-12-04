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
import { CloudSubTopic } from './sub-topic.entity';
import { CloudPracticeQuestion } from './practice-question.entity';

@ObjectType('CloudDeepTopic')
@Entity({ name: 'deep_topics' })
export class CloudDeepTopic {
  @Field(() => ID, { name: 'deep_topic_id' })
  @PrimaryGeneratedColumn({ name: 'deep_topic_id' })
  id: number;

  @Field()
  @Column({ name: 'sub_topic_id', type: 'integer' })
  sub_topic_id: number;

  @Field()
  @Column({ type: 'varchar' })
  name: string;

  @Field({ nullable: true })
  @Column({ name: 'simulation_url', type: 'varchar', nullable: true })
  simulation_url?: string;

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

  @Field(() => CloudSubTopic, { nullable: true })
  @ManyToOne(() => CloudSubTopic, (subTopic) => subTopic.deepTopics, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'sub_topic_id' })
  subTopic: CloudSubTopic;

  @Field(() => [CloudPracticeQuestion], { nullable: true })
  @OneToMany(
    () => CloudPracticeQuestion,
    (question) => question.deepTopic,
  )
  practiceQuestions: CloudPracticeQuestion[];
}
