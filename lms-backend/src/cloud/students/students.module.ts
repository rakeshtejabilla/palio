import { Module, DynamicModule } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { StudentsResolver } from './students.resolver';
import { StudentsService } from './students.service';
import { User } from '../../database/entities/cloud/user.entity';
import { UserClassEnrollment } from '../../database/entities/cloud/user-class-enrollment.entity';

@Module({
  providers: [StudentsResolver],
  exports: [],
})
export class StudentsModule {
  static forRoot(hasCloudConnection: boolean = false): DynamicModule {
    const imports = [];
    const providers: any[] = [StudentsResolver];
    const exports: any[] = [];

    if (hasCloudConnection) {
      imports.push(
        TypeOrmModule.forFeature([User, UserClassEnrollment], 'cloud'),
      );
      providers.push(StudentsService);
      exports.push(StudentsService);
    }

    return {
      module: StudentsModule,
      imports,
      providers,
      exports,
    };
  }
}
