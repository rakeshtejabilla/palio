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
import { CloudClass } from './class.entity';

@ObjectType('CloudSchoolClassAllocation')
@Entity({ name: 'school_class_allocations' })
@Unique(['school_id', 'class_id'])
export class CloudSchoolClassAllocation {
  @Field(() => ID)
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Field()
  @Column({ name: 'school_id', type: 'uuid' })
  school_id: string;

  @Field()
  @Column({ name: 'class_id', type: 'integer' })
  class_id: number;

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

  @Field(() => CloudClass, { nullable: true })
  @ManyToOne(() => CloudClass, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'class_id' })
  class: CloudClass;
}
