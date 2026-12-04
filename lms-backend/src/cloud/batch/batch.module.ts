import { Module, DynamicModule } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Batch } from '../../database/entities/cloud/batch.entity';
import { UserBatchEnrollment } from '../../database/entities/cloud/user-batch-enrollment.entity';
import { BatchService } from './batch.service';
import { BatchResolver } from './batch.resolver';

@Module({
  providers: [BatchResolver],
  exports: [],
})
export class BatchModule {
  static forRoot(hasCloudConnection: boolean = false): DynamicModule {
    const imports = [];
    const providers: any[] = [BatchResolver];
    const exports: any[] = [];

    if (hasCloudConnection) {
      imports.push(
        TypeOrmModule.forFeature([Batch, UserBatchEnrollment], 'cloud'),
      );
      providers.push(BatchService);
      exports.push(BatchService);
    }

    return {
      module: BatchModule,
      imports,
      providers,
      exports,
    };
  }
}
