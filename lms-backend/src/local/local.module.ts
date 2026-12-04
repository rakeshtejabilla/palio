import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { NetworkGuard } from '../common/guards/network.guard';
import { CommonModule } from '../common/common.module';
import { UserModule } from './user/user.module';
import { AuthModule } from './auth/auth.module';
import { SyncModule } from './syncJobs/sync.module';
import { ClassesModule } from './classes/classes.module';
import { SubjectsModule } from './subjects/subjects.module';
import { TopicsModule } from './topics/topics.module';
import { SubTopicsModule } from './sub-topics/sub-topics.module';
import { DeepTopicsModule } from './deep-topics/deep-topics.module';
import { PracticeQuestionsModule } from './practice-questions/practice-questions.module';
import { UserQuestionStatsModule } from './user-question-stats/user-question-stats.module';
import { UserEnrollmentsModule } from './userEnrollments/user-enrollments.module';
import { BatchModule } from './batch/batch.module';
import { FileUploadModule } from './fileUpload/file-upload.module';
import { StudentsModule } from './students/students.module';
import { AnalyticsModule } from './analytics/analytics.module';

@Module({
  imports: [
    CommonModule,
    UserModule,
    AuthModule,
    SyncModule,
    ClassesModule,
    SubjectsModule,
    TopicsModule,
    SubTopicsModule,
    DeepTopicsModule,
    PracticeQuestionsModule,
    UserQuestionStatsModule,
    UserEnrollmentsModule,
    BatchModule,
    FileUploadModule,
    StudentsModule,
    AnalyticsModule,
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: NetworkGuard,
    },
  ],
})
export class LocalModule {}
