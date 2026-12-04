import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TopicsResolver } from './topics.resolver';
import { TopicsService } from './topics.service';
import { Topic } from '../../database/entities/local/topic.entity';
import { CommonModule } from '../../common/common.module';
import { User } from 'src/database/entities/local/user.entity';
import { LocalUserClassEnrollment } from 'src/database/entities/local/user-class-enrollment.entity';
import { Batch } from '../../database/entities/local/batch.entity';
import { UserModule } from '../user/user.module';

@Module({
  imports: [
    TypeOrmModule.forFeature(
      [Topic, LocalUserClassEnrollment, User, Batch],
      'local',
    ),
    CommonModule,
    UserModule,
  ],
  providers: [TopicsResolver, TopicsService],
  exports: [TopicsService],
})
export class TopicsModule {}
