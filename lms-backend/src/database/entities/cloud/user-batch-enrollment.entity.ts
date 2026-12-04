import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Field, ID, ObjectType } from '@nestjs/graphql';
import { User } from './user.entity';
import { Batch } from './batch.entity';
import { School } from './school.entity';

@ObjectType('CloudUserBatchEnrollment')
@Index('idx_cloud_user_batch_enrollment_user_batch', ['user_id', 'batch_id'])
@Index('idx_cloud_user_batch_enrollment_batch_status', ['batch_id', 'status'])
@Index('idx_cloud_user_batch_enrollment_school_year', [
  'school_id',
  'academic_year',
])
@Index('idx_cloud_user_batch_enrollment_sync_status', ['sync_status'])
@Entity({ name: 'user_batch_enrollment' })
export class UserBatchEnrollment {
  @Field(() => ID)
  @PrimaryColumn({ type: 'uuid' })
  id: string;

  @Field()
  @Column({ nullable: false })
  universal_id: string;

  @Field()
  @Column({ name: 'user_id', type: 'uuid' })
  user_id: string;

  @Field()
  @Column({ name: 'batch_id', type: 'uuid' })
  batch_id: string;

  @Field()
  @Column({ name: 'school_id', type: 'uuid' })
  school_id: string;

  @Field()
  @Column({ type: 'varchar', length: 9 }) // Format: "2024-2025"
  academic_year: string;

  @Field()
  @Column({ type: 'timestamp' })
  enrolled_at: Date;

  @Field({ nullable: true })
  @Column({ type: 'timestamp', nullable: true })
  completed_at?: Date;

  @Field()
  @Column({
    type: 'enum',
    enum: ['active', 'completed', 'dropped', 'transferred', 'suspended'],
    default: 'active',
  })
  status: string;

  // Sync tracking fields
  @Field()
  @Column({ type: 'varchar', default: 'pending' })
  sync_status: string;

  @Field()
  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;

  @Field()
  @UpdateDateColumn({ type: 'timestamp' })
  updated_at: Date;

  @Field({ nullable: true })
  @DeleteDateColumn({ type: 'timestamp', nullable: true })
  deleted_at?: Date;

  // Relations (for cloud queries only, not synced)
  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user?: User;

  @ManyToOne(() => Batch, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'batch_id' })
  batch?: Batch;

  @ManyToOne(() => School, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'school_id' })
  school?: School;
}
