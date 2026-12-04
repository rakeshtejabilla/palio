import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PracticeQuestion } from '../../database/entities/local/practice-question.entity';
import { PracticeQuestionsService } from './practice-questions.service';
import { PracticeQuestionsResolver } from './practice-questions.resolver';
import { CommonModule } from '../../common/common.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([PracticeQuestion], 'local'),
    CommonModule,
  ],
  providers: [PracticeQuestionsService, PracticeQuestionsResolver],
  exports: [PracticeQuestionsService],
})
export class PracticeQuestionsModule {}
