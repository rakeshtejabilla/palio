import { Module, DynamicModule } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AnalyticsResolver } from './analytics.resolver';
import { AnalyticsService } from './analytics.service';
import { UserDeepTopicSummary } from '../../database/entities/cloud/user-deep-topic-summary.entity';
import { User } from '../../database/entities/cloud/user.entity';

@Module({})
export class AnalyticsModule {
  static forRoot(hasCloudConnection: boolean = false): DynamicModule {
    const providers = [];
    const imports = [];

    if (hasCloudConnection) {
      imports.push(
        TypeOrmModule.forFeature([UserDeepTopicSummary, User], 'cloud'),
      );
      providers.push(AnalyticsResolver, AnalyticsService);
    }

    return {
      module: AnalyticsModule,
      imports,
      providers,
      exports: hasCloudConnection ? [AnalyticsService] : [],
    };
  }
}