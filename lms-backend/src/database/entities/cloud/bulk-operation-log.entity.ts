import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';
import { Field, ID, Int, ObjectType } from '@nestjs/graphql';

/**
 * One Bulk Import or Bulk Export run by a super admin (and the subject zip
 * export of Palio Management), so every super admin sees the same history.
 */
@ObjectType('CloudBulkOperationLog')
@Entity({ name: 'bulk_operation_logs' })
@Index(['operation', 'created_at'])
export class BulkOperationLog {
  @Field(() => ID)
  @PrimaryGeneratedColumn('uuid', { name: 'log_id' })
  id: string;

  /** import | export */
  @Field()
  @Column({ type: 'varchar', length: 10 })
  operation: string;

  /** What was imported or exported, e.g. "Practice Questions", "Users" */
  @Field()
  @Column({ name: 'data_type', type: 'varchar', length: 60 })
  data_type: string;

  /** completed | failed */
  @Field()
  @Column({ type: 'varchar', length: 10 })
  status: string;

  /** Records imported or exported */
  @Field(() => Int)
  @Column({ name: 'record_count', type: 'integer', default: 0 })
  record_count: number;

  /** Rows in the uploaded file (imports) */
  @Field(() => Int, { nullable: true })
  @Column({ name: 'total_count', type: 'integer', nullable: true })
  total_count?: number;

  @Field({ nullable: true })
  @Column({ name: 'file_name', type: 'varchar', length: 255, nullable: true })
  file_name?: string;

  /** xlsx | csv | json | zip */
  @Field({ nullable: true })
  @Column({ name: 'file_format', type: 'varchar', length: 10, nullable: true })
  file_format?: string;

  /** Where it went or came from, e.g. "5th class > English > Chapter 1" */
  @Field({ nullable: true })
  @Column({ type: 'varchar', length: 500, nullable: true })
  target?: string;

  @Field({ nullable: true })
  @Column({ name: 'error_message', type: 'text', nullable: true })
  error_message?: string;

  @Field({ nullable: true })
  @Column({ name: 'user_id', type: 'uuid', nullable: true })
  user_id?: string;

  /** Name at the time, so the entry stays readable if the user is removed */
  @Field({ nullable: true })
  @Column({ name: 'user_name', type: 'varchar', length: 255, nullable: true })
  user_name?: string;

  @Field()
  @CreateDateColumn({ name: 'created_at', type: 'timestamp' })
  created_at: Date;
}
