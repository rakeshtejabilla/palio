import 'dotenv/config';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module';
import { Logger, ValidationPipe } from '@nestjs/common';
import { CloudBackupService } from './cloud/backup/backup.service';
import { ensureDatabaseExists } from './config/ensure-database';
import { isWorker, runPrimary, workerCount } from './cluster';
// eslint-disable-next-line @typescript-eslint/no-var-requires
const compression = require('compression');

/** One-time steps before any server process starts */
async function prepare() {
  // Create this mode's database if the postgres volume was first set up in the other mode
  await ensureDatabaseExists();
  // Check if Cloud DB is empty and auto-restore from Google Drive (rclone) before TypeORM initializes
  await CloudBackupService.restoreIfDatabaseEmpty();
}

async function bootstrap() {
  const dynamicModule = await AppModule.forRoot();
  const app = await NestFactory.create<NestExpressApplication>(dynamicModule, {
    logger: ['error', 'warn', 'log', 'debug', 'verbose'],
  });
  // Default is 100kb, which rejects bulk question imports with HTTP 413
  app.useBodyParser('json', { limit: '20mb' });
  const portNumber = process.env.SERVER_PORT;

  app.useGlobalPipes(
    new ValidationPipe({
      transform: true, // Automatically transform payloads to the DTO instance
      //  whitelist: true, // Strip properties not defined in the DTO
      forbidNonWhitelisted: true, // Throw an error if extra properties are present
    }),
  );

  // Enable gzip compression optimized for high concurrency (500+ users)
  app.use(
    compression({
      threshold: 1024, // Compress responses > 1KB
      level: 6, // Balanced compression (faster than level 9, still good ratio)
      memLevel: 8, // Memory usage (default, good for concurrent requests)
      strategy: 0, // Default strategy for mixed content
      filter: (req, res) => {
        // Skip compression for already-compressed formats
        const contentType = res.getHeader('Content-Type');
        if (typeof contentType === 'string') {
          if (
            contentType.includes('image/') ||
            contentType.includes('video/') ||
            contentType.includes('audio/') ||
            contentType.includes('font/woff')
          ) {
            return false;
          }
        }
        return compression.filter(req, res);
      },
    }),
  );

  app.enableCors();


  await app.listen(portNumber || 3500, '0.0.0.0');
  new Logger('backend').log(`Server is listening at ${portNumber || 3500}`);
}
// One process per CPU in cloud mode (BACKEND_WORKERS); see cluster.ts
async function main() {
  const workers = workerCount();
  if (workers <= 1) {
    await prepare();
    return bootstrap();
  }
  if (isWorker()) return bootstrap();
  await prepare();
  runPrimary(workers);
}
main();
