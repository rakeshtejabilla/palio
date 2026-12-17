import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  DeleteDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
  Index,
} from 'typeorm';
import { ObjectType, Field, ID } from '@nestjs/graphql';
import { School } from './school.entity';
import { LocalUserBatchEnrollment } from './user-batch-enrollment.entity';

@ObjectType('LocalBatch')
@Entity({ name: 'batches' })
@Index(['name', 'school'], { unique: true })
@Index('idx_local_batch_sync_status', ['sync_status'])
export class Batch {
  @Field(() => ID)
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Field()
  @Column()
  name: string;

  @Field()
  @Column({ nullable: false })
  universal_id: string;

  @Field(() => School)
  @ManyToOne(() => School, (school) => school.batches)
  @JoinColumn({ name: 'school_id' })
  school: School;

  @Field(() => String)
  @Column({ name: 'school_id' })
  school_id: string;

  @Field(() => [LocalUserBatchEnrollment], { nullable: true })
  @OneToMany(() => LocalUserBatchEnrollment, (enrollment) => enrollment.batch)
  enrollments: LocalUserBatchEnrollment[];

  // Sync tracking fields
  @Field()
  @Column({ type: 'varchar', default: 'pending' })
  sync_status: string;

  @Field()
  @Column({ type: 'timestamp', default: () => 'NOW()' })
  created_at: Date;

  @Field()
  @Column({ type: 'timestamp', default: () => 'NOW()' })
  updated_at: Date;

  // Deleted batches are kept, so the deletion can be synced to the other side
  @Field({ nullable: true })
  @DeleteDateColumn({ type: 'timestamp', nullable: true })
  deleted_at?: Date;
}
