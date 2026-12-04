import { Column, Entity, OneToMany, PrimaryColumn } from 'typeorm';
import { Field, ID, ObjectType } from '@nestjs/graphql';
import { PracticeQuestion } from './practice-question.entity';
import { LocalUserQuestionStats } from './user-question-stats.entity';

@ObjectType('BloomsTaxonomy')
@Entity({ name: 'blooms_taxonomy' })
export class BloomsTaxonomy {
  @Field(() => ID)
  @PrimaryColumn({ name: 'blooms_id', type: 'integer' })
  id: number;

  @Field()
  @Column({ type: 'varchar', unique: true })
  name: string;

  // Relations
  @OneToMany(() => PracticeQuestion, (question) => question.bloomsTaxonomy)
  practiceQuestions: PracticeQuestion[];

  @OneToMany(() => LocalUserQuestionStats, (stats) => stats.bloomsTaxonomy)
  userQuestionStats: LocalUserQuestionStats[];
}
