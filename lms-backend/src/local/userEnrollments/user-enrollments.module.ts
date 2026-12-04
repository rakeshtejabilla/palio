import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserEnrollmentsResolver } from './user-enrollments.resolver';
import { UserEnrollmentsService } from './user-enrollments.service';
import { LocalUserClassEnrollment } from '../../database/entities/local/user-class-enrollment.entity';

@Module({
  imports: [TypeOrmModule.forFeature([LocalUserClassEnrollment], 'local')],
  providers: [UserEnrollmentsResolver, UserEnrollmentsService],
  exports: [UserEnrollmentsService],
})
export class UserEnrollmentsModule {}
