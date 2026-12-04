import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import { Field, ID, ObjectType } from '@nestjs/graphql';
import { School } from './school.entity';
import { CloudSubject } from './subject.entity';

@ObjectType('CloudSchoolSubjectAllocation')
@Entity({ name: 'school_subject_allocations' })
@Unique(['school_id', 'subject_id'])
export class CloudSchoolSubjectAllocation {
  @Field(() => ID)
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Field()
  @Column({ name: 'school_id', type: 'uuid' })
  school_id: string;

  @Field()
  @Column({ name: 'subject_id', type: 'integer' })
  subject_id: number;

  @Field()
  @Column({ type: 'boolean', default: true })
  is_active: boolean;

  @Field()
  @CreateDateColumn({
    name: 'allocated_at',
    type: 'timestamp',
    default: () => 'NOW()',
  })
  allocated_at: Date;

  @Field(() => School, { nullable: true })
  @ManyToOne(() => School, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'school_id' })
  school: School;

  @Field(() => CloudSubject, { nullable: true })
  @ManyToOne(() => CloudSubject, (subject) => subject.allocations, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'subject_id' })
  subject: CloudSubject;
}
