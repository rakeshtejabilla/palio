import {
  Entity,
  PrimaryColumn,
  Column,
  DeleteDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
  Index,
} from 'typeorm';
import { ObjectType, Field, ID } from '@nestjs/graphql';
import { School } from './school.entity';
import { UserBatchEnrollment } from './user-batch-enrollment.entity';

@ObjectType('CloudBatch')
@Entity({ name: 'batches' })
@Index('idx_cloud_batch_sync_status', ['sync_status'])
@Index('idx_cloud_batch_universal_id', ['universal_id'])
export class Batch {
  @Field(() => ID)
  @PrimaryColumn({ type: 'uuid' })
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

  @Field(() => [UserBatchEnrollment], { nullable: true })
  @OneToMany(() => UserBatchEnrollment, (enrollment) => enrollment.batch)
  enrollments: UserBatchEnrollment[];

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
