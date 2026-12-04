import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ClassesResolver } from './classes.resolver';
import { ClassesService } from './classes.service';
import { Class } from '../../database/entities/local/class.entity';
import { CommonModule } from '../../common/common.module';
import { Batch } from '../../database/entities/local/batch.entity';
import { UserModule } from '../user/user.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Class, Batch], 'local'),
    CommonModule,
    forwardRef(() => UserModule),
  ],
  providers: [ClassesResolver, ClassesService],
  exports: [ClassesService],
})
export class ClassesModule {}
