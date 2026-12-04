import { Module, DynamicModule } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { School } from '../../database/entities/cloud/school.entity';
import { SchoolService } from './school.service';
import { SchoolResolver } from './school.resolver';

@Module({
  providers: [SchoolResolver],
  exports: [],
})
export class SchoolModule {
  static forRoot(hasCloudConnection: boolean = false): DynamicModule {
    const imports = [];
    const providers: any[] = [SchoolResolver];
    const exports: any[] = [];

    if (hasCloudConnection) {
      imports.push(TypeOrmModule.forFeature([School], 'cloud'));
      providers.push(SchoolService);
      exports.push(SchoolService);
    }

    return {
      module: SchoolModule,
      imports,
      providers,
      exports,
    };
  }
}
