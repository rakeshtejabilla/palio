import { Module, Global } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EnrollmentService } from './services/enrollment.service';
import { AccessControlService } from './services/access-control.service';
import { ConnectionService } from './services/connection.service';
import { LocalUserClassEnrollment } from '../database/entities/local/user-class-enrollment.entity';
import { Subject } from '../database/entities/local/subject.entity';
import { User } from '../database/entities/local/user.entity';

@Global()
@Module({
  imports: [
    // Only import local DB entities when in local mode
    ...(process.env.IS_LOCAL_SERVER === 'true'
      ? [
          TypeOrmModule.forFeature(
            [LocalUserClassEnrollment, Subject, User],
            'local',
          ),
        ]
      : []),
  ],
  providers: [
    // Only provide services that use local DB when in local mode
    ...(process.env.IS_LOCAL_SERVER === 'true'
      ? [EnrollmentService, AccessControlService]
      : []),
    ConnectionService,
  ],
  exports: [
    ...(process.env.IS_LOCAL_SERVER === 'true'
      ? [EnrollmentService, AccessControlService]
      : []),
    ConnectionService,
  ],
})
export class CommonModule {}
