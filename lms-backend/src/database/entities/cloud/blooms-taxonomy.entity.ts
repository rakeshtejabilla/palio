import { Column, Entity, OneToMany, PrimaryColumn } from 'typeorm';
import { Field, ID, ObjectType } from '@nestjs/graphql';
import { CloudPracticeQuestion } from './practice-question.entity';

@ObjectType('CloudBloomsTaxonomy')
@Entity({ name: 'blooms_taxonomy' })
export class CloudBloomsTaxonomy {
  @Field(() => ID)
  @PrimaryColumn({ name: 'blooms_id', type: 'integer' })
  id: number;

  @Field()
  @Column({ type: 'varchar', unique: true })
  name: string;

  @OneToMany(() => CloudPracticeQuestion, (question) => question.bloomsTaxonomy)
  practiceQuestions: CloudPracticeQuestion[];
}
