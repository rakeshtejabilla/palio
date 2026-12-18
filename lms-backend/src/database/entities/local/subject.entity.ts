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
import { Class } from './class.entity';
import { Topic } from './topic.entity';
import { LocalUserClassEnrollment } from './user-class-enrollment.entity';

@ObjectType('Subject')
@Entity({ name: 'subjects' })
export class Subject {
  @Field(() => ID, { name: 'subject_id' })
  @PrimaryGeneratedColumn({ name: 'subject_id' })
  id: number;

  @Field()
  @Column({ name: 'class_id', type: 'integer' })
  class_id: number;

  @Field()
  @Column({ type: 'varchar' })
  name: string;

  /** Study PDF for the subject (served from /uploads/subject-pdfs) */
  @Field({ nullable: true })
  @Column({ name: 'pdf_url', type: 'varchar', nullable: true })
  pdf_url?: string;

  @Field(() => String, { nullable: true })
  class_name?: string;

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
  @Field(() => Class, { nullable: true })
  @ManyToOne(() => Class, (classEntity) => classEntity.subjects, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'class_id' })
  class: Class;

  @OneToMany(() => Topic, (topic) => topic.subject)
  topics: Topic[];

  @OneToMany(() => LocalUserClassEnrollment, (enrollment) => enrollment.subject)
  enrollments: LocalUserClassEnrollment[];
}
