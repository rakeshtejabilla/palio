import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Field, ID, ObjectType } from '@nestjs/graphql';
import { CloudSubject } from './subject.entity';

@ObjectType('CloudClass')
@Entity({ name: 'classes' })
export class CloudClass {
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

  @Field({ nullable: true })
  @DeleteDateColumn({ name: 'deleted_at', type: 'timestamp', nullable: true })
  deleted_at?: Date;

  @Field(() => [CloudSubject], { nullable: true })
  @OneToMany(() => CloudSubject, (subject) => subject.class)
  subjects: CloudSubject[];
}
