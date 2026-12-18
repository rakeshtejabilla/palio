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
import { CloudClass } from './class.entity';
import { CloudTopic } from './topic.entity';
import { CloudSchoolSubjectAllocation } from './school-subject-allocation.entity';

@ObjectType('CloudSubject')
@Entity({ name: 'subjects' })
export class CloudSubject {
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

  @Field(() => CloudClass, { nullable: true })
  @ManyToOne(() => CloudClass, (classEntity) => classEntity.subjects, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'class_id' })
  class: CloudClass;

  // Not a DB column: filled by CloudPortalService.getAllSubjects (same as the local entity)
  @Field(() => String, { nullable: true })
  class_name?: string;

  @Field(() => [CloudTopic], { nullable: true })
  @OneToMany(() => CloudTopic, (topic) => topic.subject)
  topics: CloudTopic[];

  @OneToMany(
    () => CloudSchoolSubjectAllocation,
    (allocation) => allocation.subject,
  )
  allocations: CloudSchoolSubjectAllocation[];
}
