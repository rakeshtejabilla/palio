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
import { CloudSubject } from './subject.entity';
import { CloudSubTopic } from './sub-topic.entity';

@ObjectType('CloudTopic')
@Entity({ name: 'topics' })
export class CloudTopic {
  @Field(() => ID, { name: 'topic_id' })
  @PrimaryGeneratedColumn({ name: 'topic_id' })
  id: number;

  @Field()
  @Column({ name: 'subject_id', type: 'integer' })
  subject_id: number;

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

  @Field(() => CloudSubject, { nullable: true })
  @ManyToOne(() => CloudSubject, (subject) => subject.topics, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'subject_id' })
  subject: CloudSubject;

  @Field(() => [CloudSubTopic], { nullable: true })
  @OneToMany(() => CloudSubTopic, (subTopic) => subTopic.topic)
  subTopics: CloudSubTopic[];
}
