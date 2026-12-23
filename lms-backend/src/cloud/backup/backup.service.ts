import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { execFile } from 'child_process';
import { promisify } from 'util';
import * as fs from 'fs';
import * as path from 'path';
// eslint-disable-next-line @typescript-eslint/no-var-requires
const archiver = require('archiver');
import * as AdmZip from 'adm-zip';
import { Client } from 'pg';

const execFileAsync = promisify(execFile);

export interface BackupRunResult {
  success: boolean;
  fileName?: string;
  deletedOldBackups: string[];
  message: string;
}

@Injectable()
export class CloudBackupService {
  private readonly logger = new Logger(CloudBackupService.name);

  private static getPgBinary(name: 'pg_dump' | 'pg_restore'): string {
    const pgBinDir = process.env.PG_BIN_DIR;
    const ext = process.platform === 'win32' ? '.exe' : '';
    return pgBinDir ? path.join(pgBinDir, `${name}${ext}`) : `${name}${ext}`;
  }

  private static getRcloneArgsPrefix(): string[] {
    const configPath = process.env.RCLONE_CONFIG_PATH;
    return configPath ? ['--config', configPath] : [];
  }

  private static getRcloneBin(): string {
    return process.env.RCLONE_BIN || 'rclone';
  }

  private static getBackupTempDir(): string {
    return (
      process.env.BACKUP_TEMP_DIR ||
      path.join(process.cwd(), 'backups')
    );
  }

  private static getUploadsDir(): string {
    return (
      process.env.UPLOADS_DIRECTORY ||
      path.join(process.cwd(), 'uploads')
    );
  }

  /**
   * Daily scheduled backup (default 2:00 AM server time).
   * Only runs on the Cloud server when BACKUP_ENABLED=true.
   */
  @Cron(process.env.BACKUP_CRON || CronExpression.EVERY_DAY_AT_2AM)
  async handleScheduledBackup(): Promise<void> {
    if (process.env.IS_LOCAL_SERVER === 'true') return;
    if (process.env.BACKUP_ENABLED !== 'true') return;

    this.logger.log('⏰ Starting scheduled daily cloud backup...');
    const res = await this.createAndUploadBackup();
    if (res.success) {
      this.logger.log(`✅ Scheduled backup completed: ${res.fileName}`);
    } else {
      this.logger.error(`❌ Scheduled backup failed: ${res.message}`);
    }
  }

  /**
   * Dumps palio_cloud + zips UPLOADS_DIRECTORY, uploads to Google Drive via rclone,
   * and enforces retention (default: keep latest 7 backups, delete oldest on 8th).
   */
  async createAndUploadBackup(): Promise<BackupRunResult> {
    // The daily run and the "Back up now" button must not overlap
    if (CloudBackupService.running) {
      return {
        success: false,
        deletedOldBackups: [],
        message: 'A backup is already running. Please wait for it to finish.',
      };
    }
    CloudBackupService.running = true;
    try {
      return await this.runBackup();
    } finally {
      CloudBackupService.running = false;
    }
  }

  private static running = false;

  static isRunning(): boolean {
    return CloudBackupService.running;
  }

  private async runBackup(): Promise<BackupRunResult> {
    const deletedOldBackups: string[] = [];
    const tempDir = CloudBackupService.getBackupTempDir();
    fs.mkdirSync(tempDir, { recursive: true });

    const now = new Date();
    const stamp = now.toISOString().replace(/[:.]/g, '-').slice(0, 19);
    const dumpPath = path.join(tempDir, `db_${stamp}.dump`);
    const zipName = `palio_cloud_${stamp}.zip`;
    const zipPath = path.join(tempDir, zipName);

    try {
      // 1. Run pg_dump on Cloud DB
      const pgDump = CloudBackupService.getPgBinary('pg_dump');
      await execFileAsync(
        pgDump,
        [
          '-h',
          process.env.PG_CLOUD_DB_HOST || '127.0.0.1',
          '-p',
          process.env.PG_CLOUD_DB_PORT || '5432',
          '-U',
          process.env.PG_CLOUD_DB_USER || 'postgres',
          '-F',
          'c',
          '-f',
          dumpPath,
          process.env.PG_CLOUD_DB_NAME || 'palio_cloud',
        ],
        {
          env: {
            ...process.env,
            PGPASSWORD: process.env.PG_CLOUD_DB_PASSWORD || '',
          },
          maxBuffer: 1024 * 1024 * 50,
        },
      );

      // 2. Zip db.dump + uploads/ into palio_cloud_<timestamp>.zip
      await this.createBackupZip(dumpPath, CloudBackupService.getUploadsDir(), zipPath);

      // Clean raw dump after zipping
      if (fs.existsSync(dumpPath)) fs.unlinkSync(dumpPath);

      // 3. Upload zip to Google Drive via rclone
      const remote = process.env.RCLONE_REMOTE;
      if (!remote) {
        return {
          success: true,
          fileName: zipName,
          deletedOldBackups,
          message: `Local zip created at ${zipPath} (RCLONE_REMOTE not set — skipped Drive upload)`,
        };
      }

      const rclone = CloudBackupService.getRcloneBin();
      const prefix = CloudBackupService.getRcloneArgsPrefix();

      await execFileAsync(rclone, [...prefix, 'copy', zipPath, remote]);
      this.logger.log(`☁️ Uploaded ${zipName} to ${remote}`);

      // 4. Retention: keep only the newest N backups (default 7)
      const retention = parseInt(process.env.BACKUP_RETENTION_DAYS || '7', 10);
      const remoteFiles = await this.listRemoteBackups();
      if (remoteFiles.length > retention) {
        const toDelete = remoteFiles.slice(retention);
        for (const oldFile of toDelete) {
          await execFileAsync(rclone, [
            ...prefix,
            'deletefile',
            `${remote.replace(/\/+$/, '')}/${oldFile}`,
          ]);
          deletedOldBackups.push(oldFile);
          this.logger.log(`🗑️ Deleted old Drive backup: ${oldFile}`);
        }
      }

      // Also prune local staging zips beyond retention
      const localZips = fs
        .readdirSync(tempDir)
        .filter((f) => f.startsWith('palio_cloud_') && f.endsWith('.zip'))
        .sort()
        .reverse();
      for (const oldLocal of localZips.slice(retention)) {
        fs.unlinkSync(path.join(tempDir, oldLocal));
      }

      return {
        success: true,
        fileName: zipName,
        deletedOldBackups,
        message: `Backup ${zipName} uploaded to ${remote}. Removed ${deletedOldBackups.length} old backup(s).`,
      };
    } catch (error) {
      if (fs.existsSync(dumpPath)) fs.unlinkSync(dumpPath);
      this.logger.error(`Backup failed: ${error.message}`, error.stack);
      return {
        success: false,
        deletedOldBackups,
        message: `Backup failed: ${error.message}`,
      };
    }
  }

  /**
   * Lists backup zip filenames in RCLONE_REMOTE sorted newest-first.
   */
  async listRemoteBackups(): Promise<string[]> {
    const remote = process.env.RCLONE_REMOTE;
    if (!remote) return [];

    const rclone = CloudBackupService.getRcloneBin();
    const prefix = CloudBackupService.getRcloneArgsPrefix();

    try {
      const { stdout } = await execFileAsync(rclone, [
        ...prefix,
        'lsf',
        '--format',
        'tp',
        '--files-only',
        remote,
      ]);

      return stdout
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line) => {
          const [ts, name] = line.split(';');
          return { ts: ts || '', name: name || '' };
        })
        .filter(
          (item) =>
            item.name.startsWith('palio_cloud_') && item.name.endsWith('.zip'),
        )
        .sort((a, b) => b.ts.localeCompare(a.ts))
        .map((item) => item.name);
    } catch (err) {
      this.logger.warn(`Could not list remote backups: ${err.message}`);
      return [];
    }
  }

  private createBackupZip(
    dumpPath: string,
    uploadsDir: string,
    zipPath: string,
  ): Promise<void> {
    return new Promise((resolve, reject) => {
      const output = fs.createWriteStream(zipPath);
      const archive = archiver('zip', { zlib: { level: 6 } });

      output.on('close', () => resolve());
      archive.on('error', (err) => reject(err));
      archive.pipe(output);

      archive.file(dumpPath, { name: 'db.dump' });
      if (fs.existsSync(uploadsDir)) {
        archive.directory(uploadsDir, 'uploads');
      }

      archive.finalize();
    });
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // PRE-BOOT AUTO-RESTORE (runs in main.ts before TypeORM synchronize!)
  // ═══════════════════════════════════════════════════════════════════════════

  static async restoreIfDatabaseEmpty(): Promise<void> {
    if (process.env.IS_LOCAL_SERVER === 'true') return;
    if (process.env.AUTO_RESTORE_ON_EMPTY !== 'true') return;

    const logger = new Logger('CloudAutoRestore');
    const client = new Client({
      host: process.env.PG_CLOUD_DB_HOST || '127.0.0.1',
      port: +(process.env.PG_CLOUD_DB_PORT || 5432),
      user: process.env.PG_CLOUD_DB_USER || 'postgres',
      password: process.env.PG_CLOUD_DB_PASSWORD || '',
      database: process.env.PG_CLOUD_DB_NAME || 'palio_cloud',
      ssl:
        process.env.PG_CLOUD_DB_SSL === 'true'
          ? { rejectUnauthorized: false }
          : false,
    });

    try {
      await client.connect();
      const tblRes = await client.query(
        `SELECT to_regclass('public.schools') AS tbl`,
      );
      const hasSchoolsTable = !!tblRes.rows[0]?.tbl;

      if (hasSchoolsTable) {
        const cntRes = await client.query(
          `SELECT COUNT(*)::int AS cnt FROM schools`,
        );
        const count = cntRes.rows[0]?.cnt ?? 0;
        if (count > 0) {
          logger.log(
            `Cloud DB healthy (${count} school(s) found) — auto-restore not needed.`,
          );
          await client.end();
          return;
        }
      }
      await client.end();
    } catch (err) {
      logger.warn(
        `Cloud DB check failed during auto-restore probe: ${err.message}`,
      );
      try {
        await client.end();
      } catch {
        // ignore
      }
      return;
    }

    logger.warn(
      '⚠️ Cloud DB appears empty (0 schools). Searching for latest backup to restore...',
    );

    const tempDir = this.getBackupTempDir();
    fs.mkdirSync(tempDir, { recursive: true });

    let zipToRestore: string | null = null;
    const remote = process.env.RCLONE_REMOTE;
    const rclone = this.getRcloneBin();
    const prefix = this.getRcloneArgsPrefix();

    if (remote) {
      try {
        const { stdout } = await execFileAsync(rclone, [
          ...prefix,
          'lsf',
          '--format',
          'tp',
          '--files-only',
          remote,
        ]);
        const latestRemote = stdout
          .split(/\r?\n/)
          .map((l) => l.trim())
          .filter(Boolean)
          .map((l) => {
            const [ts, name] = l.split(';');
            return { ts: ts || '', name: name || '' };
          })
          .filter(
            (i) => i.name.startsWith('palio_cloud_') && i.name.endsWith('.zip'),
          )
          .sort((a, b) => b.ts.localeCompare(a.ts))[0]?.name;

        if (latestRemote) {
          logger.log(`⬇️ Downloading latest Drive backup: ${latestRemote}`);
          await execFileAsync(rclone, [
            ...prefix,
            'copy',
            `${remote.replace(/\/+$/, '')}/${latestRemote}`,
            tempDir,
          ]);
          zipToRestore = path.join(tempDir, latestRemote);
        }
      } catch (err) {
        logger.warn(`Drive download via rclone failed: ${err.message}`);
      }
    }

    // Fallback to newest local backup zip if Drive was unavailable
    if (!zipToRestore && fs.existsSync(tempDir)) {
      const localLatest = fs
        .readdirSync(tempDir)
        .filter((f) => f.startsWith('palio_cloud_') && f.endsWith('.zip'))
        .sort()
        .reverse()[0];
      if (localLatest) {
        zipToRestore = path.join(tempDir, localLatest);
      }
    }

    if (!zipToRestore || !fs.existsSync(zipToRestore)) {
      logger.warn('No backup zip found. Starting with fresh database.');
      return;
    }

    const extractDir = path.join(tempDir, 'restore_tmp');
    if (fs.existsSync(extractDir)) {
      fs.rmSync(extractDir, { recursive: true, force: true });
    }

    try {
      logger.log(`📦 Extracting backup: ${zipToRestore}`);
      const zip = new AdmZip(zipToRestore);
      zip.extractAllTo(extractDir, true);

      const dumpFile = path.join(extractDir, 'db.dump');
      if (fs.existsSync(dumpFile)) {
        const pgRestore = this.getPgBinary('pg_restore');
        logger.log('🔄 Restoring PostgreSQL database from db.dump...');
        await execFileAsync(
          pgRestore,
          [
            '--clean',
            '--if-exists',
            '--no-owner',
            '-h',
            process.env.PG_CLOUD_DB_HOST || '127.0.0.1',
            '-p',
            process.env.PG_CLOUD_DB_PORT || '5432',
            '-U',
            process.env.PG_CLOUD_DB_USER || 'postgres',
            '-d',
            process.env.PG_CLOUD_DB_NAME || 'palio_cloud',
            dumpFile,
          ],
          {
            env: {
              ...process.env,
              PGPASSWORD: process.env.PG_CLOUD_DB_PASSWORD || '',
            },
            maxBuffer: 1024 * 1024 * 50,
          },
        );
        logger.log('✅ PostgreSQL database restored successfully.');
      }

      const extractedUploads = path.join(extractDir, 'uploads');
      const targetUploads = this.getUploadsDir();
      if (fs.existsSync(extractedUploads)) {
        fs.mkdirSync(targetUploads, { recursive: true });
        fs.cpSync(extractedUploads, targetUploads, { recursive: true });
        logger.log(`✅ Simulation & upload files restored to ${targetUploads}`);
      }
    } catch (err) {
      logger.error(`❌ Auto-restore failed: ${err.message}`, err.stack);
    } finally {
      if (fs.existsSync(extractDir)) {
        fs.rmSync(extractDir, { recursive: true, force: true });
      }
    }
  }
}
