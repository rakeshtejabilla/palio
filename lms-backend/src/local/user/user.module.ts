import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '../../database/entities/local/user.entity';
import { Role } from '../../database/entities/local/role.entity';
import { School } from '../../database/entities/local/school.entity';
import { UserService } from './user.service';
import { UserResolver } from './user.resolver';
import { UserController } from './user.controller';
import { Batch } from 'src/database/entities/local/batch.entity';
import { BatchModule } from '../batch/batch.module';
import { LocalUserBatchEnrollment } from '../../database/entities/local/user-batch-enrollment.entity';
import { UserBatchEnrollmentService } from './user-batch-enrollment.service';
import {
  UserBatchEnrollmentResolver,
  BatchEnrollmentResolver,
  UserEnrollmentResolver,
} from './user-batch-enrollment.resolver';
import { ClassesModule } from '../classes/classes.module';
import { SubjectsModule } from '../subjects/subjects.module';

@Module({
  imports: [
    TypeOrmModule.forFeature(
      [User, Role, School, Batch, LocalUserBatchEnrollment],
      'local',
    ),
    BatchModule,
    forwardRef(() => ClassesModule),
    forwardRef(() => SubjectsModule),
  ],
  providers: [
    UserService,
    UserResolver,
    UserBatchEnrollmentService,
    UserBatchEnrollmentResolver,
    BatchEnrollmentResolver,
    UserEnrollmentResolver,
  ],
  controllers: [UserController],
  exports: [UserService, UserBatchEnrollmentService],
})
export class UserModule {}
