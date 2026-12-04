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
import { LocalUserClassEnrollment } from './user-class-enrollment.entity';
import { School } from './school.entity';

@ObjectType('Class')
@Entity({ name: 'classes' })
export class Class {
  @Field(() => ID, { name: 'class_id' })
  @PrimaryGeneratedColumn({ name: 'class_id' })
  id: number;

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

  @ManyToOne(() => School, (school) => school.classes)
  @JoinColumn({ name: 'school_id' })
  school: School;

  @Field({ nullable: true })
  @DeleteDateColumn({ name: 'deleted_at', type: 'timestamp', nullable: true })
  deleted_at?: Date;

  // Relations
  @OneToMany(() => Subject, (subject) => subject.class)
  subjects: Subject[];

  @OneToMany(() => LocalUserClassEnrollment, (enrollment) => enrollment.class)
  enrollments: LocalUserClassEnrollment[];
}
