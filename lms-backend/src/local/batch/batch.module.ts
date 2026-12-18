import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Batch } from '../../database/entities/local/batch.entity';
import { School } from '../../database/entities/local/school.entity';
import { User } from '../../database/entities/local/user.entity';
import { LocalUserBatchEnrollment } from '../../database/entities/local/user-batch-enrollment.entity';
import { LocalUserClassEnrollment } from '../../database/entities/local/user-class-enrollment.entity';
import { Class } from '../../database/entities/local/class.entity';
import { BatchService } from './batch.service';
import { BatchResolver } from './batch.resolver';
import { UserBatchEnrollmentService } from '../user/user-batch-enrollment.service';

@Module({
  imports: [
    TypeOrmModule.forFeature(
      [Batch, School, User, LocalUserBatchEnrollment, LocalUserClassEnrollment, Class],
      'local',
    ),
  ],
  providers: [BatchService, BatchResolver, UserBatchEnrollmentService],
  exports: [BatchService],
})
export class BatchModule {}
