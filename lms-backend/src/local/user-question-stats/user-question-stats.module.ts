import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LocalUserQuestionStats } from '../../database/entities/local/user-question-stats.entity';
import { UserQuestionStatsService } from './user-question-stats.service';
import { UserQuestionStatsResolver } from './user-question-stats.resolver';
import { CommonModule } from '../../common/common.module';
import { PracticeQuestion } from '../../database/entities/local/practice-question.entity';
import { DeepTopic } from '../../database/entities/local/deep-topic.entity';
import { LocalUserBatchEnrollment } from '../../database/entities/local/user-batch-enrollment.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature(
      [
        LocalUserQuestionStats,
        PracticeQuestion,
        DeepTopic,
        LocalUserBatchEnrollment,
      ],
      'local',
    ),
    CommonModule,
  ],
  providers: [UserQuestionStatsService, UserQuestionStatsResolver],
  exports: [UserQuestionStatsService],
})
export class UserQuestionStatsModule {}
