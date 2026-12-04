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
import { Field, ID, ObjectType } from '@nestjs/graphql';
import GraphQLJSON from 'graphql-type-json';
import { User } from './user.entity';
import { School } from './school.entity';
import { DeepTopic } from './deep-topic.entity';

@ObjectType('LocalUserDeepTopicSummary')
@Entity({ name: 'user_deep_topic_summary' })
@Index(['user_id', 'deep_topic_id'], { unique: true })
@Index(['school_id'])
@Index(['sync_status'])
@Index(['updated_at'])
export class LocalUserDeepTopicSummary {
  @Field(() => ID)
  @PrimaryGeneratedColumn('uuid', { name: 'summary_id' })
  id: string;

  @Field()
  @Column({ name: 'user_id', type: 'uuid', nullable: false })
  user_id: string;

  @Field()
  @Column({ nullable: false })
  universal_id: string;

  @Field()
  @Column({ name: 'school_id', type: 'uuid', nullable: false })
  school_id: string;

  @Field()
  @Column({ name: 'deep_topic_id', type: 'integer', nullable: false })
  deep_topic_id: number;

  @Field()
  @Column({ name: 'deep_topic_name', type: 'varchar', nullable: false })
  deep_topic_name: string;

  @Field()
  @Column({ type: 'text', nullable: false })
  summary: string;

  @Field(() => GraphQLJSON, { nullable: true })
  @Column({ name: 'verdict_summary', type: 'json', nullable: true })
  verdict_summary?: any;

  @Field(() => GraphQLJSON, { nullable: true })
  @Column({ name: 'verdict_score', type: 'json', nullable: true })
  verdict_score?: any;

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
  @ManyToOne(() => User, (user) => user.deepTopicSummaries, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @ManyToOne(() => School, (school) => school.userDeepTopicSummaries, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'school_id' })
  school: School;

  @ManyToOne(() => DeepTopic, (deepTopic) => deepTopic.userSummaries, {
    nullable: true,
  })
  @JoinColumn({ name: 'deep_topic_id' })
  deepTopic?: DeepTopic;
}
