import { Module, DynamicModule, Logger } from '@nestjs/common';
import { GeminiService } from './gemini.service';
import { GeminiResolver } from './gemini.resolver';
import { LLMQueueTriggerService } from './llm-queue-trigger.service';
import { LLMAnalyticsResolver } from './llm-analytics.resolver';
import { CloudQueueModule } from '../queue/cloud-queue.module';
import { UserStatsAnalysisProcessor } from '../queue/processors/user-stats-analysis.processor';

/**
 * LLMModule - Large Language Model services
 */
@Module({
  providers: [GeminiResolver],
  exports: [],
})
export class LLMModule {
  private static readonly logger = new Logger(LLMModule.name);

  static forRoot(hasCloudConnection: boolean = false): DynamicModule {
    const imports: any[] = [CloudQueueModule.forRoot(hasCloudConnection)];
    const providers: any[] = [GeminiResolver];
    const exports: any[] = [];

    if (hasCloudConnection) {
      this.logger.log('🚀 LLMModule: Full LLM services enabled');
      providers.push(GeminiService, LLMQueueTriggerService, LLMAnalyticsResolver, UserStatsAnalysisProcessor);
      exports.push(GeminiService, LLMQueueTriggerService);
    } else {
      this.logger.warn(
        '⚠️ LLMModule: LLM queue and analytics services disabled (no cloud connection)',
      );
      providers.push(GeminiService);
      exports.push(GeminiService);
    }

    return {
      module: LLMModule,
      imports,
      providers,
      exports,
    };
  }
}
