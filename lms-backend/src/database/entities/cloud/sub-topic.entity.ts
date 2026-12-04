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
import { CloudTopic } from './topic.entity';
import { CloudDeepTopic } from './deep-topic.entity';

@ObjectType('CloudSubTopic')
@Entity({ name: 'sub_topics' })
export class CloudSubTopic {
  @Field(() => ID, { name: 'sub_topic_id' })
  @PrimaryGeneratedColumn({ name: 'sub_topic_id' })
  id: number;

  @Field()
  @Column({ name: 'topic_id', type: 'integer' })
  topic_id: number;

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
  @DeleteDateColumn({ name: 'deleted_at', type: 'timestamp', nullable: true })
  deleted_at?: Date;

  @Field(() => CloudTopic, { nullable: true })
  @ManyToOne(() => CloudTopic, (topic) => topic.subTopics, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'topic_id' })
  topic: CloudTopic;

  @Field(() => [CloudDeepTopic], { nullable: true })
  @OneToMany(() => CloudDeepTopic, (deepTopic) => deepTopic.subTopic)
  deepTopics: CloudDeepTopic[];
}
