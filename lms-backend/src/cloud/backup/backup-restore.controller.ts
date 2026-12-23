import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Post,
  Query,
  Res,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { spawn } from 'child_process';
import { Response } from 'express';
import * as fs from 'fs';
import * as path from 'path';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/guards/roles.decorator';
import { CloudBackupService, RestoreResult } from './backup.service';

const uploadDir = path.join(
  process.env.BACKUP_TEMP_DIR || path.join(process.cwd(), 'backups'),
  'restore_uploads',
);

/** "Restore" button: replaces everything with an uploaded backup zip */
@Controller('cloud/backup')
export class CloudBackupRestoreController {
  constructor(private readonly backupService: CloudBackupService) {}

  @Post('restore')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('superadmin')
  @UseInterceptors(
    FileInterceptor('file', {
      // On disk, not in memory: backups can be hundreds of MB
      storage: diskStorage({
        destination: (_req, _file, cb) => {
          fs.mkdirSync(uploadDir, { recursive: true });
          cb(null, uploadDir);
        },
        filename: (_req, file, cb) => {
          const base = path.basename(file.originalname || 'backup.zip').replace(/[^a-zA-Z0-9._-]/g, '_');
          cb(null, `${Date.now()}_${base}`.slice(0, 200));
        },
      }),
      limits: { fileSize: 1024 * 1024 * 1024 },
    }),
  )
  async restore(
    @UploadedFile() file: Express.Multer.File,
    @Body('confirm') confirm: string,
    @Req() req: any,
  ): Promise<RestoreResult> {
    if (!file) throw new BadRequestException('Please choose a backup zip file.');
    if (confirm !== 'RESTORE') {
      fs.rmSync(file.path, { force: true });
      throw new BadRequestException('Type RESTORE to confirm.');
    }
    if (path.extname(file.originalname || '').toLowerCase() !== '.zip') {
      fs.rmSync(file.path, { force: true });
      throw new BadRequestException('Please choose a .zip backup file.');
    }
    // Keep the original name: it carries the backup's date
    const named = path.join(uploadDir, path.basename(file.originalname).replace(/[^a-zA-Z0-9._-]/g, '_'));
    fs.renameSync(file.path, named);
    return this.backupService.restoreFromUpload(named, req.user?.email || req.user?.id || 'superadmin');
  }

  /** Download a backup from the Google Drive folder to the browser */
  @Get('download')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('superadmin')
  async download(@Query('file_name') fileName: string, @Res() res: Response): Promise<void> {
    if (!/^palio_cloud_[\w-]+\.zip$/.test(fileName || '')) {
      throw new BadRequestException('Choose a backup from the list.');
    }
    const remote = process.env.RCLONE_REMOTE;
    // Only a name from the folder listing, never a path
    if (!remote || !(await this.backupService.listRemoteBackups()).includes(fileName)) {
      throw new BadRequestException('That backup is not in the Google Drive folder.');
    }
    const configPath = process.env.RCLONE_CONFIG_PATH;
    const child = spawn(process.env.RCLONE_BIN || 'rclone', [
      ...(configPath ? ['--config', configPath] : []),
      'cat',
      `${remote.replace(/\/+$/, '')}/${fileName}`,
    ]);
    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
    child.stdout.pipe(res);
    child.on('error', () => res.destroy());
    child.on('close', (code) => {
      // A failed download must not look like a complete (but cut-off) file
      if (code !== 0) res.destroy(new Error('rclone cat failed'));
    });
    res.on('close', () => child.kill());
  }

  /** Restore a backup chosen from the Google Drive folder */
  @Post('restore-from-drive')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('superadmin')
  async restoreFromDrive(
    @Body('file_name') fileName: string,
    @Body('confirm') confirm: string,
    @Req() req: any,
  ): Promise<RestoreResult> {
    if (confirm !== 'RESTORE') throw new BadRequestException('Type RESTORE to confirm.');
    if (!/^palio_cloud_[\w-]+\.zip$/.test(fileName || '')) {
      throw new BadRequestException('Choose a backup from the list.');
    }
    return this.backupService.restoreFromDrive(fileName, req.user?.email || req.user?.id || 'superadmin');
  }
}
