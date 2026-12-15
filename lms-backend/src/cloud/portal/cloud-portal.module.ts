import { Module, DynamicModule, Logger } from '@nestjs/common';
import { CloudPortalService } from './cloud-portal.service';
import { CloudPortalResolver } from './cloud-portal.resolver';
import { SyncRequestService } from './sync-request.service';
import { SyncRequestResolver } from './sync-request.resolver';
import { AuthModule } from '../auth/auth.module';
import { LLMModule } from '../llm/llm.module';

@Module({})
export class CloudPortalModule {
  private static readonly logger = new Logger(CloudPortalModule.name);

  static forRoot(enablePortal: boolean = false): DynamicModule {
    if (!enablePortal) {
      return { module: CloudPortalModule, providers: [], exports: [] };
    }

    this.logger.log(
      '🏫 CloudPortalModule enabled (Multi-tenant Cloud mode for students/teachers/admins)',
    );

    return {
      module: CloudPortalModule,
      imports: [AuthModule.forRoot(true), LLMModule.forRoot(true)],
      providers: [
        CloudPortalService,
        CloudPortalResolver,
        SyncRequestService,
        SyncRequestResolver,
      ],
      exports: [CloudPortalService],
    };
  }
}
