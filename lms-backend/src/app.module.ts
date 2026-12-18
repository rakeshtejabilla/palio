import { DynamicModule, Logger } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { RolesSeeder } from './database/roles.seeder';
import { CloudModule } from './cloud/cloud.module';
import { LocalModule } from './local/local.module';
import { BloomsTaxonomySeeder } from './database/bloomsTaxonomy.seeder';
import { DatabaseService } from './database/database.service';
import { CommonModule } from './common/common.module';
import {
  typeOrmConfigLocal,
  typeOrmConfigCloud,
} from './config/typeorm.config';
import * as dns from 'dns';
import { promisify } from 'util';
import { ServeStaticModule } from '@nestjs/serve-static';
import { ScheduleModule } from '@nestjs/schedule';
import * as path from 'path';

const uploadsBaseDir =
  process.env.UPLOADS_DIRECTORY || path.join(__dirname, '../../../uploads');

// Common static file serving options
const commonStaticOptions = {
  index: false,
  redirect: false,
  dotfiles: 'ignore',
  fallthrough: true,
  etag: true,
  lastModified: true,
};

// Common configuration for all static routes
const commonRouteConfig = {
  renderPath: '/__non_existent_render_path__',
  exclude: ['/api*', '/graphql*', '/files*'],
};

// Set headers for simulation assets (HTML, JS, CSS, fonts, images, audio)
const setSimulationHeaders = (res, filePath) => {
  const ext = path.extname(filePath).toLowerCase();
  const mimeTypes = {
    '.js': 'application/javascript',
    '.css': 'text/css',
    '.html': 'text/html',
    '.woff': 'font/woff',
    '.woff2': 'font/woff2',
    '.ttf': 'font/ttf',
    '.mp3': 'audio/mpeg',
    '.ogg': 'audio/ogg',
    '.wav': 'audio/wav',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.gif': 'image/gif',
    '.svg': 'image/svg+xml',
    '.webp': 'image/webp',
  };

  if (mimeTypes[ext]) {
    res.setHeader('Content-Type', mimeTypes[ext]);
  }
  res.setHeader('Access-Control-Allow-Origin', '*');
};

// Set headers for video assets
const setVideoHeaders = (res, filePath) => {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === '.mp4') {
    res.setHeader('Content-Type', 'video/mp4');
    res.setHeader('Accept-Ranges', 'bytes');
  } else if (ext === '.webm') {
    res.setHeader('Content-Type', 'video/webm');
  }
  res.setHeader('Access-Control-Allow-Origin', '*');
};

export class AppModule {
  private static readonly logger = new Logger(AppModule.name);
  private static readonly lookup = promisify(dns.lookup);

  static async checkInternetConnection(): Promise<boolean> {
    try {
      await this.lookup('google.com');
      return true;
    } catch {
      return false;
    }
  }

  static async forRoot(): Promise<DynamicModule> {
    const isLocalServer = process.env.IS_LOCAL_SERVER === 'true';
    const isOnline = await this.checkInternetConnection();

    this.logger.log(`Server Mode: ${isLocalServer ? 'LOCAL' : 'CLOUD'}`);
    this.logger.log(`Network Status: ${isOnline ? 'ONLINE' : 'OFFLINE'}`);

    const imports = [
      ConfigModule.forRoot({ isGlobal: true }),
      ScheduleModule.forRoot(),
      // Serve static files for simulations, videos, and other uploads
      ServeStaticModule.forRoot(
        {
          rootPath: path.join(uploadsBaseDir, 'simulations'),
          serveRoot: '/uploads/simulations',
          ...commonRouteConfig,
          serveStaticOptions: {
            ...commonStaticOptions,
            maxAge: '1y',
            setHeaders: setSimulationHeaders,
          },
        },
        {
          rootPath: path.join(uploadsBaseDir, 'videos'),
          serveRoot: '/uploads/videos',
          ...commonRouteConfig,
          serveStaticOptions: {
            ...commonStaticOptions,
            maxAge: '1y',
            setHeaders: setVideoHeaders,
          },
        },
        {
          // Subject study PDFs; each upload gets a new file name
          rootPath: path.join(uploadsBaseDir, 'subject-pdfs'),
          serveRoot: '/uploads/subject-pdfs',
          ...commonRouteConfig,
          serveStaticOptions: {
            ...commonStaticOptions,
            maxAge: '1y',
            setHeaders: (res) => {
              res.setHeader('Content-Type', 'application/pdf');
              res.setHeader('Content-Disposition', 'inline');
            },
          },
        },
        {
          rootPath: path.join(uploadsBaseDir, 'others'),
          serveRoot: '/uploads/others',
          ...commonRouteConfig,
          serveStaticOptions: {
            ...commonStaticOptions,
            maxAge: '1d',
          },
        },
      ),
      GraphQLModule.forRoot<ApolloDriverConfig>({
        driver: ApolloDriver,
        autoSchemaFile: true,
        context: ({ req }) => ({ req }),
        // Enable playground - it should work offline with recent versions
        playground: true,
        introspection: true,
      }),
      CommonModule,
    ];

    const providers: any[] = [RolesSeeder, DatabaseService];

    // Configure modules based on the three scenarios:
    // 1. IS_LOCAL_SERVER=true AND device offline → only local queries and modules
    // 2. IS_LOCAL_SERVER=true AND device online → both local and cloud queries/modules
    // 3. IS_LOCAL_SERVER=false → only cloud (no local)

    if (isLocalServer) {
      // Always add local database and module when IS_LOCAL_SERVER=true
      this.logger.log('Adding local database connection and LocalModule');
      imports.push(
        TypeOrmModule.forRootAsync({
          name: 'local',
          useFactory: () => ({ ...typeOrmConfigLocal, name: 'local' }),
        }),
        LocalModule,
      );
      providers.push(BloomsTaxonomySeeder);

      // For local server mode, add CloudModule with hasCloudConnection=false
      // so the local server does NOT open a direct connection to PG_CLOUD_DB_*
      // (sync communicates with Cloud over HTTP via CLOUD_SERVER_URL).
      this.logger.log(
        'Adding CloudModule (API-only mode; skipping direct cloud DB connection)',
      );
      imports.push(CloudModule.forRoot(false));
    } else {
      // IS_LOCAL_SERVER=false - Cloud mode only
      this.logger.log('Cloud server mode: Adding CloudModule only');
      imports.push(CloudModule.forRoot(isOnline));

      if (isOnline) {
        // Practice questions reference blooms_taxonomy (ids 1-6) via a foreign
        // key, so the cloud DB needs these rows too. The seeder only inserts
        // missing levels and never modifies existing rows.
        providers.push(BloomsTaxonomySeeder);
        this.logger.log('Adding cloud database connection');
        imports.push(
          TypeOrmModule.forRootAsync({
            name: 'cloud',
            useFactory: () => ({
              ...typeOrmConfigCloud,
              name: 'cloud',
              autoLoadEntities: false,
            }),
          }),
        );
      } else {
        this.logger.warn(
          'Cloud server offline - database connection will be established when connectivity is restored',
        );
      }
    }

    this.logger.log(`Final imports count: ${imports.length}`);
    this.logger.log(`Final providers count: ${providers.length}`);

    return {
      module: AppModule,
      imports,
      providers,
      exports: [DatabaseService],
    };
  }
}
