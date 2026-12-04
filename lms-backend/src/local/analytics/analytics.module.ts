import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AnalyticsResolver } from './analytics.resolver';
import { AnalyticsService } from './analytics.service';
import { LocalUserDeepTopicSummary } from '../../database/entities/local/user-deep-topic-summary.entity';
import { User } from '../../database/entities/local/user.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      LocalUserDeepTopicSummary, 
      User
    ], 'local'),
  ],
  providers: [AnalyticsResolver, AnalyticsService],
  exports: [AnalyticsService],
})
export class AnalyticsModule {}