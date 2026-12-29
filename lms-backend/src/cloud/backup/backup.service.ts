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
import { isLocked, tryLock, unlock } from '../cache/cloud-cache';
import { isJobRunner, restartBackend } from '../../cluster';

const execFileAsync = promisify(execFile);

export interface RestoreResult {
  success: boolean;
  message: string;
  backup_date?: string;
  safety_copy?: string;
}

/** Cloud logins issued before this time stop working (set by a restore) */
const RESTORED_AT_FILE = 'restored_at';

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

    // Every backend process gets this timer; only the job runner (one chosen
    // process, see cluster.ts) makes the backup. Works without Redis.
    if (!isJobRunner()) return;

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
    // The daily run and the "Back up now" button must not overlap, in this
    // or any other backend process
    if (!(await CloudBackupService.begin())) {
      return {
        success: false,
        deletedOldBackups: [],
        message: 'A backup is already running. Please wait for it to finish.',
      };
    }
    try {
      return await this.runBackup();
    } finally {
      await CloudBackupService.end();
    }
  }

  private static running = false;
  private static lockToken: string | null = null;

  /** Takes the backup/restore lock shared by all backend processes */
  private static async begin(): Promise<boolean> {
    if (CloudBackupService.running) return false;
    const token = await tryLock('backup', 6 * 3600);
    if (!token) return false;
    CloudBackupService.running = true;
    CloudBackupService.lockToken = token;
    return true;
  }

  private static async end(): Promise<void> {
    CloudBackupService.running = false;
    const token = CloudBackupService.lockToken;
    CloudBackupService.lockToken = null;
    if (token) await unlock('backup', token);
  }

  /** Whether a backup or restore is running in any backend process */
  static async isRunning(): Promise<boolean> {
    return CloudBackupService.running || (await isLocked('backup'));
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
  // RESTORE FROM AN UPLOADED BACKUP ZIP ("Restore" button)
  // ═══════════════════════════════════════════════════════════════════════════

  /** Time of the last restore (ms), read once at start-up; 0 = never */
  static readonly restoredAt: number = (() => {
    try {
      const file = path.join(CloudBackupService.getBackupTempDir(), RESTORED_AT_FILE);
      return parseInt(fs.readFileSync(file, 'utf8').trim(), 10) || 0;
    } catch {
      return 0;
    }
  })();

  /**
   * Replaces the whole cloud database and the uploaded files with the
   * contents of a backup zip. A safety copy of the current state is made
   * first and put back if the restore fails. The backend then restarts, so
   * every table is rebuilt and old cloud logins end.
   */
  async restoreFromUpload(zipPath: string, by: string): Promise<RestoreResult> {
    if (!(await CloudBackupService.begin())) {
      fs.rmSync(zipPath, { force: true });
      return { success: false, message: 'A backup or restore is already running. Please wait for it to finish.' };
    }
    const tempDir = CloudBackupService.getBackupTempDir();
    const extractDir = path.join(tempDir, `restore_upload_${Date.now()}`);
    try {
      // 1. Check the file before anything changes
      let zip: AdmZip;
      try {
        zip = new AdmZip(zipPath);
      } catch {
        return { success: false, message: 'This is not a valid zip file.' };
      }
      const entries = zip.getEntries();
      if (entries.some((e) => e.entryName.includes('..') || path.isAbsolute(e.entryName))) {
        return { success: false, message: 'The zip contains unsafe file paths.' };
      }
      if (!entries.some((e) => e.entryName === 'db.dump')) {
        return { success: false, message: 'This is not a Palio backup: db.dump is missing.' };
      }
      fs.mkdirSync(extractDir, { recursive: true });
      zip.extractAllTo(extractDir, true);
      const dumpFile = path.join(extractDir, 'db.dump');

      const pgRestore = CloudBackupService.getPgBinary('pg_restore');
      let toc = '';
      try {
        ({ stdout: toc } = await execFileAsync(pgRestore, ['-l', dumpFile], { maxBuffer: 1024 * 1024 * 50 }));
      } catch {
        return { success: false, message: 'The database file in this backup cannot be read.' };
      }
      if (!['schools', 'users', 'roles'].every((t) => new RegExp(`TABLE public ${t} `).test(toc))) {
        return { success: false, message: 'This backup is not from a Palio cloud server.' };
      }
      const backupDate = (/palio_cloud_(\d{4}-\d{2}-\d{2}T\d{2}-\d{2}-\d{2})/.exec(path.basename(zipPath)) || [])[1];

      // 2. Safety copy of the current database and files
      const safetyCopy = await this.createSafetyCopy();
      this.logger.warn(`Restore requested by ${by}; safety copy ${safetyCopy}`);

      // 3. Database
      try {
        await CloudBackupService.replaceDatabase(dumpFile);
      } catch (err) {
        this.logger.error(`Restore failed, putting the previous database back: ${err.message}`);
        const back = path.join(extractDir, 'safety');
        new AdmZip(path.join(tempDir, safetyCopy)).extractAllTo(back, true);
        await CloudBackupService.replaceDatabase(path.join(back, 'db.dump'));
        return {
          success: false,
          message: `The restore failed and the previous data was put back: ${err.message}`.slice(0, 500),
        };
      }

      // 4. Uploaded files: exactly the ones in the backup
      const extractedUploads = path.join(extractDir, 'uploads');
      const targetUploads = CloudBackupService.getUploadsDir();
      fs.mkdirSync(targetUploads, { recursive: true });
      for (const item of fs.readdirSync(targetUploads)) {
        fs.rmSync(path.join(targetUploads, item), { recursive: true, force: true });
      }
      if (fs.existsSync(extractedUploads)) {
        fs.cpSync(extractedUploads, targetUploads, { recursive: true });
      }

      // 5. End older cloud logins and note the restore in the history
      fs.writeFileSync(path.join(tempDir, RESTORED_AT_FILE), String(Date.now()));
      await CloudBackupService.logRestore(path.basename(zipPath), by);

      // 6. Restart, so the server starts cleanly on the restored data
      // (with several backend processes, all of them restart)
      setTimeout(() => {
        this.logger.warn('Restarting after restore...');
        restartBackend();
      }, 1500);

      return {
        success: true,
        message: 'Restore complete. The server is restarting; log in with an account from the backup.',
        backup_date: backupDate,
        safety_copy: safetyCopy,
      };
    } catch (err) {
      this.logger.error(`Restore failed: ${err.message}`, err.stack);
      return { success: false, message: `Restore failed: ${err.message}`.slice(0, 500) };
    } finally {
      fs.rmSync(extractDir, { recursive: true, force: true });
      fs.rmSync(zipPath, { force: true });
      await CloudBackupService.end();
    }
  }

  /**
   * Restores a backup chosen from the Google Drive folder: it is downloaded
   * to the server, then restored exactly like an uploaded file.
   */
  async restoreFromDrive(fileName: string, by: string): Promise<RestoreResult> {
    if (await CloudBackupService.isRunning()) {
      return { success: false, message: 'A backup or restore is already running. Please wait for it to finish.' };
    }
    const remote = process.env.RCLONE_REMOTE;
    if (!remote) return { success: false, message: 'No Google Drive folder is set up on this server (RCLONE_REMOTE).' };
    // Only a name from the folder listing, never a path
    const available = await this.listRemoteBackups();
    if (!available.includes(fileName)) {
      return { success: false, message: 'That backup is not in the Google Drive folder.' };
    }
    const dir = path.join(CloudBackupService.getBackupTempDir(), 'restore_uploads');
    fs.mkdirSync(dir, { recursive: true });
    try {
      await execFileAsync(CloudBackupService.getRcloneBin(), [
        ...CloudBackupService.getRcloneArgsPrefix(),
        'copy',
        `${remote.replace(/\/+$/, '')}/${fileName}`,
        dir,
      ]);
    } catch (err) {
      return { success: false, message: `Could not download the backup from Google Drive: ${err.message}`.slice(0, 500) };
    }
    const local = path.join(dir, fileName);
    if (!fs.existsSync(local)) return { success: false, message: 'The backup could not be downloaded.' };
    return this.restoreFromUpload(local, by);
  }

  /** pg_dump + uploads into pre_restore_<time>.zip in the backups folder (newest 3 kept) */
  private async createSafetyCopy(): Promise<string> {
    const tempDir = CloudBackupService.getBackupTempDir();
    const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    const dumpPath = path.join(tempDir, `pre_restore_${stamp}.dump`);
    const name = `pre_restore_${stamp}.zip`;
    try {
      await execFileAsync(
        CloudBackupService.getPgBinary('pg_dump'),
        ['-h', process.env.PG_CLOUD_DB_HOST || '127.0.0.1', '-p', process.env.PG_CLOUD_DB_PORT || '5432',
          '-U', process.env.PG_CLOUD_DB_USER || 'postgres', '-F', 'c', '-f', dumpPath,
          process.env.PG_CLOUD_DB_NAME || 'palio_cloud'],
        { env: { ...process.env, PGPASSWORD: process.env.PG_CLOUD_DB_PASSWORD || '' }, maxBuffer: 1024 * 1024 * 50 },
      );
      await this.createBackupZip(dumpPath, CloudBackupService.getUploadsDir(), path.join(tempDir, name));
    } finally {
      fs.rmSync(dumpPath, { force: true });
    }
    const old = fs.readdirSync(tempDir).filter((f) => /^pre_restore_.*\.zip$/.test(f)).sort().reverse();
    for (const f of old.slice(3)) fs.rmSync(path.join(tempDir, f), { force: true });
    return name;
  }

  private static dbClient(): Client {
    return new Client({
      host: process.env.PG_CLOUD_DB_HOST || '127.0.0.1',
      port: +(process.env.PG_CLOUD_DB_PORT || 5432),
      user: process.env.PG_CLOUD_DB_USER || 'postgres',
      password: process.env.PG_CLOUD_DB_PASSWORD || '',
      database: process.env.PG_CLOUD_DB_NAME || 'palio_cloud',
      ssl: process.env.PG_CLOUD_DB_SSL === 'true' ? { rejectUnauthorized: false } : false,
    });
  }

  /** Empties the database (every table, not only those in the dump) and loads the dump */
  private static async replaceDatabase(dumpFile: string): Promise<void> {
    const client = CloudBackupService.dbClient();
    await client.connect();
    try {
      await client.query('DROP SCHEMA public CASCADE; CREATE SCHEMA public;');
    } finally {
      await client.end();
    }
    await execFileAsync(
      CloudBackupService.getPgBinary('pg_restore'),
      ['--no-owner', '--no-acl', '--exit-on-error', '-h', process.env.PG_CLOUD_DB_HOST || '127.0.0.1',
        '-p', process.env.PG_CLOUD_DB_PORT || '5432', '-U', process.env.PG_CLOUD_DB_USER || 'postgres',
        '-d', process.env.PG_CLOUD_DB_NAME || 'palio_cloud', dumpFile],
      { env: { ...process.env, PGPASSWORD: process.env.PG_CLOUD_DB_PASSWORD || '' }, maxBuffer: 1024 * 1024 * 50 },
    );
  }

  /** Adds a "restore" row to the import/export history, if the backup has that table */
  private static async logRestore(fileName: string, by: string): Promise<void> {
    const client = CloudBackupService.dbClient();
    try {
      await client.connect();
      const t = await client.query(`SELECT to_regclass('public.bulk_operation_logs') AS t`);
      if (t.rows[0]?.t) {
        await client.query(
          `INSERT INTO bulk_operation_logs (operation, data_type, status, record_count, file_name, file_format, user_name)
           VALUES ('restore', 'Backup restore', 'completed', 1, $1, 'zip', $2)`,
          [fileName.slice(0, 255), (by || '').slice(0, 255)],
        );
      }
    } catch {
      /* the restore itself succeeded */
    } finally {
      await client.end().catch(() => undefined);
    }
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
