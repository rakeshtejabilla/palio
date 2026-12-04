import { Module, DynamicModule } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '../../database/entities/cloud/user.entity';
import { Role } from '../../database/entities/cloud/role.entity';
import { School } from '../../database/entities/cloud/school.entity';
import { UserService } from './user.service';
import { UserResolver } from './user.resolver';

@Module({
  providers: [UserResolver],
  exports: [],
})
export class UserModule {
  static forRoot(hasCloudConnection: boolean = false): DynamicModule {
    const imports = [];
    const providers: any[] = [UserResolver];
    const exports: any[] = [];

    if (hasCloudConnection) {
      imports.push(TypeOrmModule.forFeature([User, Role, School], 'cloud'));
      providers.push(UserService);
      exports.push(UserService);
    }

    return {
      module: UserModule,
      imports,
      providers,
      exports,
    };
  }
}
