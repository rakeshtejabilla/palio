import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { ObjectType, Field, ID, Int, Float } from '@nestjs/graphql';
import { SyncDirection } from '../../../local/syncJobs/enums/sync-direction.enum';
import { SyncStatus } from '../../../local/syncJobs/enums/sync-status.enum';

@ObjectType('SyncJob')
@Index('idx_sync_jobs_school_status', ['school_id', 'status'])
@Index('idx_sync_jobs_created_at', ['created_at'])
@Entity({ name: 'sync_jobs' })
export class SyncJob {
  @Field(() => ID)
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Field()
  @Column({ type: 'uuid', name: 'school_id' })
  school_id: string;

  @Field()
  @Column({ type: 'uuid' })
  initiated_by_user_id: string; // Changed from int to uuid

  @Field()
  @Column({ type: 'varchar' })
  initiated_by_role: string;

  @Field()
  @Column({ type: 'varchar' })
  initiated_from: string;

  @Field(() => SyncDirection)
  @Column({ type: 'enum', enum: SyncDirection })
  direction: SyncDirection;

  @Field(() => SyncStatus)
  @Column({
    type: 'enum',
    enum: SyncStatus,
    default: SyncStatus.PENDING,
  })
  status: SyncStatus;

  @Field(() => Int)
  @Column({ type: 'int', default: 0 })
  total_batches: number;

  @Field(() => Int)
  @Column({ type: 'int', default: 0 })
  processed_batches: number;

  @Field(() => Int)
  @Column({ type: 'int', default: 0 })
  total_records: number;

  @Field(() => Int)
  @Column({ type: 'int', default: 0 })
  processed_records: number;

  @Field(() => Int)
  @Column({ type: 'int', default: 0 })
  local_to_cloud_total_records: number;

  @Field(() => Int)
  @Column({ type: 'int', default: 0 })
  local_to_cloud_processed_records: number;

  @Field(() => Int)
  @Column({ type: 'int', default: 0 })
  local_to_cloud_total_batches: number;

  @Field(() => Int)
  @Column({ type: 'int', default: 0 })
  local_to_cloud_processed_batches: number;

  @Field(() => Int)
  @Column({ type: 'int', default: 0 })
  cloud_to_local_total_records: number;

  @Field(() => Int)
  @Column({ type: 'int', default: 0 })
  cloud_to_local_processed_records: number;

  @Field(() => Int)
  @Column({ type: 'int', default: 0 })
  cloud_to_local_total_batches: number;

  @Field(() => Int)
  @Column({ type: 'int', default: 0 })
  cloud_to_local_processed_batches: number;

  @Field(() => Float)
  @Column({ type: 'float', default: 0 })
  progress_percentage: number;

  @Field({ nullable: true })
  @Column({ type: 'varchar', nullable: true })
  current_step?: string | null;

  @Field({ nullable: true })
  @Column({ type: 'text', nullable: true })
  error_message?: string | null;

  @Field({ nullable: true })
  @Column({ type: 'timestamp', nullable: true })
  started_at?: Date | null;

  @Field({ nullable: true })
  @Column({ type: 'timestamp', nullable: true })
  completed_at?: Date | null;

  @Field()
  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;

  @Field()
  @UpdateDateColumn({ type: 'timestamp' })
  updated_at: Date;
}
