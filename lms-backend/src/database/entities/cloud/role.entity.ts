import { Entity, PrimaryColumn, Column } from 'typeorm';
import { ObjectType, Field, Int } from '@nestjs/graphql';

@ObjectType('CloudRole')
@Entity({ name: 'roles' })
export class Role {
  @Field(() => Int)
  @PrimaryColumn()
  id: number;

  @Field()
  @Column({ unique: true })
  name: string;

  @Field()
  @Column({ type: 'varchar', default: 'pending' })
  sync_status: string;
}
