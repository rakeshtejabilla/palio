import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FileUploadController } from './file-upload.controller';
import { FileUploadService } from './file-upload.service';
import { DeepTopic } from '../../database/entities/local/deep-topic.entity';

@Module({
  imports: [TypeOrmModule.forFeature([DeepTopic], 'local')],
  controllers: [FileUploadController],
  providers: [FileUploadService],
})
export class FileUploadModule {}
