import { Module, DynamicModule } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CloudClass } from '../../database/entities/cloud/class.entity';
import { CloudSubject } from '../../database/entities/cloud/subject.entity';
import { CloudTopic } from '../../database/entities/cloud/topic.entity';
import { CloudSubTopic } from '../../database/entities/cloud/sub-topic.entity';
import { CloudDeepTopic } from '../../database/entities/cloud/deep-topic.entity';
import { CloudPracticeQuestion } from '../../database/entities/cloud/practice-question.entity';
import { CloudBloomsTaxonomy } from '../../database/entities/cloud/blooms-taxonomy.entity';
import { CloudSchoolSubjectAllocation } from '../../database/entities/cloud/school-subject-allocation.entity';
import { CloudSchoolClassAllocation } from '../../database/entities/cloud/school-class-allocation.entity';
import { School } from '../../database/entities/cloud/school.entity';
import { CloudCurriculumService } from './curriculum.service';
import { CloudCurriculumResolver } from './curriculum.resolver';
import { CloudFileUploadController } from './cloud-file-upload.controller';

@Module({
  providers: [CloudCurriculumResolver],
  controllers: [CloudFileUploadController],
})
export class CurriculumModule {
  static forRoot(hasCloudConnection: boolean = false): DynamicModule {
    const imports = [];
    const providers: any[] = [CloudCurriculumResolver];
    const controllers: any[] = [CloudFileUploadController];
    const exports: any[] = [];

    if (hasCloudConnection) {
      imports.push(
        TypeOrmModule.forFeature(
          [
            CloudClass,
            CloudSubject,
            CloudTopic,
            CloudSubTopic,
            CloudDeepTopic,
            CloudPracticeQuestion,
            CloudBloomsTaxonomy,
            CloudSchoolSubjectAllocation,
            CloudSchoolClassAllocation,
            School,
          ],
          'cloud',
        ),
      );
      providers.push(CloudCurriculumService);
      exports.push(CloudCurriculumService);
    }

    return {
      module: CurriculumModule,
      imports,
      providers,
      controllers,
      exports,
    };
  }
}
