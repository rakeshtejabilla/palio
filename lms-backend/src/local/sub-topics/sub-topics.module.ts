import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SubTopicsResolver } from './sub-topics.resolver';
import { SubTopicsService } from './sub-topics.service';
import { SubTopic } from '../../database/entities/local/sub-topic.entity';
import { Topic } from '../../database/entities/local/topic.entity';
import { CommonModule } from '../../common/common.module';
import { Batch } from '../../database/entities/local/batch.entity';
import { UserModule } from '../user/user.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([SubTopic, Topic, Batch], 'local'),
    CommonModule,
    UserModule,
  ],
  providers: [SubTopicsResolver, SubTopicsService],
  exports: [SubTopicsService],
})
export class SubTopicsModule {}
