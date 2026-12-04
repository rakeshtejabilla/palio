import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Field, ID, ObjectType } from '@nestjs/graphql';
import { User } from './user.entity';
import { Batch } from './batch.entity';
import { School } from './school.entity';

@ObjectType('LocalUserBatchEnrollment')
@Index('idx_local_user_batch_enrollment_user_batch', ['user', 'batch'], {
  unique: true,
  where: "status = 'active'",
}) // Ensure one active enrollment per user per batch
@Index('idx_local_user_batch_enrollment_batch_status', ['batch', 'status'])
@Index('idx_local_user_batch_enrollment_school_year', [
  'school',
  'academic_year',
])
@Index('idx_local_user_batch_enrollment_sync_status', ['sync_status'])
@Entity({ name: 'user_batch_enrollment' })
export class LocalUserBatchEnrollment {
  @Field(() => ID)
  @PrimaryGeneratedColumn('uuid')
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
  @Column({ type: 'varchar', default: 'synced' })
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

  // Relations
  @Field(() => User)
  @ManyToOne(() => User, (user) => user.batchEnrollments, {
    onDelete: 'CASCADE',
    eager: false,
  })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Field(() => Batch)
  @ManyToOne(() => Batch, (batch) => batch.enrollments, {
    onDelete: 'CASCADE',
    eager: false,
  })
  @JoinColumn({ name: 'batch_id' })
  batch: Batch;

  @Field(() => School)
  @ManyToOne(() => School, { onDelete: 'CASCADE', eager: false })
  @JoinColumn({ name: 'school_id' })
  school: School;
}
