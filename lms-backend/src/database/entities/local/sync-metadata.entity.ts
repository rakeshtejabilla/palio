import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Field, ID, ObjectType } from '@nestjs/graphql';

@ObjectType('SyncMetadata')
@Index('idx_sync_metadata_school_entity', ['school_id', 'entity_name'], {
  unique: true,
})
@Entity({ name: 'sync_metadata' })
export class SyncMetadata {
  @Field(() => ID)
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Field()
  @Column({ type: 'uuid' })
  school_id: string;

  @Field()
  @Column({ type: 'varchar' })
  entity_name: string;

  @Field({ nullable: true })
  @Column({ type: 'timestamp', nullable: true })
  last_cloud_pull_at?: Date | null;

  @Field({ nullable: true })
  @Column({ type: 'timestamp', nullable: true })
  last_local_push_at?: Date | null;

  @Field()
  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;

  @Field()
  @UpdateDateColumn({ type: 'timestamp' })
  updated_at: Date;
}
