import { Module, DynamicModule } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { AuthService } from './auth.service';
import { AuthResolver } from './auth.resolver';
import { JwtStrategy } from './jwt.strategy';
import { UserModule } from '../user/user.module';
import * as dotenv from 'dotenv';
dotenv.config();

@Module({
  imports: [
    PassportModule,
    JwtModule.register({
      secret: process.env.JWT_SECRET,
      signOptions: { expiresIn: '12h' },
    }),
  ],
  providers: [AuthResolver, JwtStrategy],
  exports: [],
})
export class AuthModule {
  static forRoot(hasCloudConnection: boolean = false): DynamicModule {
    const imports = [
      UserModule.forRoot(hasCloudConnection),
      PassportModule,
      JwtModule.register({
        secret: process.env.JWT_SECRET,
        signOptions: { expiresIn: '12h' },
      }),
    ];

    const providers: any[] = [AuthResolver, JwtStrategy];
    const exports: any[] = [];

    if (hasCloudConnection) {
      providers.push(AuthService);
      exports.push(AuthService);
    }

    return {
      module: AuthModule,
      imports,
      providers,
      exports,
    };
  }
}
