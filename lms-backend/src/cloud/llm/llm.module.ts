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

  /**
   * LLMModule is imported by both CloudModule and CloudSyncModule. Returning
   * the same DynamicModule instance for the same arguments lets Nest resolve
   * both imports to a single module, so UserStatsAnalysisProcessor (and its
   * Bull @Process('analyze-submissions') handler) is registered only once.
   */
  private static readonly dynamicModules = new Map<boolean, DynamicModule>();

  static forRoot(hasCloudConnection: boolean = false): DynamicModule {
    const cached = this.dynamicModules.get(hasCloudConnection);
    if (cached) {
      return cached;
    }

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

    const dynamicModule: DynamicModule = {
      module: LLMModule,
      imports,
      providers,
      exports,
    };
    this.dynamicModules.set(hasCloudConnection, dynamicModule);
    return dynamicModule;
  }
}
