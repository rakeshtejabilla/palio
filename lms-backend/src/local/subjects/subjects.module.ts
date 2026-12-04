import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SubjectsResolver } from './subjects.resolver';
import { SubjectsService } from './subjects.service';
import { Subject } from '../../database/entities/local/subject.entity';
import { Topic } from '../../database/entities/local/topic.entity';
import { SubTopic } from '../../database/entities/local/sub-topic.entity';
import { DeepTopic } from '../../database/entities/local/deep-topic.entity';
import { User } from '../../database/entities/local/user.entity';
import { CommonModule } from '../../common/common.module';
import { LocalUserClassEnrollment } from '../../database/entities/local/user-class-enrollment.entity';
import { Batch } from '../../database/entities/local/batch.entity';
import { UserModule } from '../user/user.module';

@Module({
  imports: [
    TypeOrmModule.forFeature(
      [
        Subject,
        Topic,
        SubTopic,
        DeepTopic,
        User,
        LocalUserClassEnrollment,
        Batch,
      ],
      'local',
    ),
    CommonModule,
    forwardRef(() => UserModule),
  ],
  providers: [SubjectsResolver, SubjectsService],
  exports: [SubjectsService],
})
export class SubjectsModule {}
