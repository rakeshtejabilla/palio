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
import { Subject } from './subject.entity';
import { SubTopic } from './sub-topic.entity';
import { LocalUserClassEnrollment } from './user-class-enrollment.entity';

@ObjectType('Topic')
@Entity({ name: 'topics' })
export class Topic {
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

  // Relations
  @ManyToOne(() => Subject, (subject) => subject.topics, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'subject_id' })
  subject: Subject;

  @OneToMany(() => SubTopic, (subTopic) => subTopic.topic)
  subTopics: SubTopic[];

  @OneToMany(() => LocalUserClassEnrollment, (enrollment) => enrollment.topic)
  enrollments: LocalUserClassEnrollment[];
}
