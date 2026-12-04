import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DeepTopicsResolver } from './deep-topics.resolver';
import { DeepTopicsService } from './deep-topics.service';
import { DeepTopic } from '../../database/entities/local/deep-topic.entity';
import { CommonModule } from '../../common/common.module';
import { SubTopic } from '../../database/entities/local/sub-topic.entity';
import { Topic } from '../../database/entities/local/topic.entity';
import { Batch } from '../../database/entities/local/batch.entity';
import { UserModule } from '../user/user.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([DeepTopic, SubTopic, Topic, Batch], 'local'),
    CommonModule,
    UserModule,
  ],
  providers: [DeepTopicsResolver, DeepTopicsService],
  exports: [DeepTopicsService],
})
export class DeepTopicsModule {}
