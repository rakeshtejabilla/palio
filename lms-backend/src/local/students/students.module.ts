import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { StudentsResolver } from './students.resolver';
import { StudentsService } from './students.service';
import { User } from '../../database/entities/local/user.entity';
import { LocalUserClassEnrollment } from '../../database/entities/local/user-class-enrollment.entity';
import { LocalUserBatchEnrollment } from '../../database/entities/local/user-batch-enrollment.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      User, 
      LocalUserClassEnrollment, 
      LocalUserBatchEnrollment
    ], 'local'),
  ],
  providers: [StudentsResolver, StudentsService],
  exports: [StudentsService],
})
export class StudentsModule {}