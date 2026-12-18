import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ActionType } from './file-upload.controller';
import { DeepTopic } from '../../database/entities/local/deep-topic.entity';
import * as unzipper from 'unzipper';
import * as fs from 'fs';
import * as path from 'path';

const uploadsBaseDir =
  process.env.UPLOADS_DIRECTORY || path.join(__dirname, '../../../uploads');

@Injectable()
export class FileUploadService {
  constructor(
    @InjectRepository(DeepTopic, 'local')
    private deepTopicRepo: Repository<DeepTopic>,
  ) {}
  /**
   * Encodes a filename for safe API usage
   */
  private encodeFilename(filename: string): string {
    return encodeURIComponent(filename);
  }

  /**
   * Decodes a filename from API usage
   */
  private decodeFilename(encoded: string): string {
    return decodeURIComponent(encoded);
  }

  /** A name like '../../.env' would reach files outside the uploads folder */
  private assertPlainName(filename: string): void {
    if (!filename || filename === '..' || /[\\/\0]/.test(filename)) {
      throw new NotFoundException('File not found');
    }
  }

  /**
   * Get base directory from action type
   */
  private getBaseDir(actionType: ActionType): string {
    switch (actionType) {
      case ActionType.Video:
        return 'videos';
      case ActionType.Simulation:
        return 'simulations';
      case ActionType.Others:
        return 'others';
      default:
        return 'others';
    }
  }

  /**
   * Validate user authentication
   */
  private validateUser(user: any): void {
    if (!user || !user.id) {
      throw new Error('Authenticated user is required');
    }
  }

  /**
   * Get the deep topic path
   */
  private getDeepTopicPath(
    actionType: ActionType,
    subTopicId: string,
    deepTopicId: string,
  ): string {
    const baseDir = this.getBaseDir(actionType);
    return path.join(uploadsBaseDir, baseDir, subTopicId, deepTopicId);
  }

  /**
   * Get content type based on file extension
   */
  private getContentType(ext: string): string {
    const contentTypeMap: Record<string, string> = {
      // Web
      '.html': 'text/html',
      '.css': 'text/css',
      '.js': 'application/javascript',
      '.json': 'application/json',
      // Images
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.png': 'image/png',
      '.gif': 'image/gif',
      '.svg': 'image/svg+xml',
      '.webp': 'image/webp',
      '.ico': 'image/x-icon',
      // Videos
      '.mp4': 'video/mp4',
      '.webm': 'video/webm',
      // Audio
      '.mp3': 'audio/mpeg',
      '.wav': 'audio/wav',
      '.ogg': 'audio/ogg',
      // Fonts
      '.woff': 'font/woff',
      '.woff2': 'font/woff2',
      '.ttf': 'font/ttf',
      '.eot': 'application/vnd.ms-fontobject',
      // Documents
      '.pdf': 'application/pdf',
      '.zip': 'application/zip',
    };

    return contentTypeMap[ext.toLowerCase()] || 'application/octet-stream';
  }

  /**
   * Get cache control header based on file extension
   */
  private getCacheControl(ext: string): string {
    const staticAssets = [
      '.js',
      '.css',
      '.woff',
      '.woff2',
      '.ttf',
      '.png',
      '.jpg',
      '.jpeg',
      '.gif',
      '.svg',
    ];

    if (staticAssets.includes(ext)) {
      return 'public, max-age=31536000, immutable'; // 1 year
    } else if (ext === '.html') {
      return 'no-cache, must-revalidate';
    } else {
      return 'public, max-age=86400'; // 1 day
    }
  }

  async handleFileUpload(
    file: Express.Multer.File,
    subTopicId: string,
    deepTopicId: string,
    user: any,
    actionType: ActionType,
  ) {
    this.validateUser(user);

    const deepTopicPath = this.getDeepTopicPath(
      actionType,
      subTopicId,
      deepTopicId,
    );

    if (!fs.existsSync(deepTopicPath)) {
      fs.mkdirSync(deepTopicPath, { recursive: true });
    }

    // Add timestamp for uniqueness
    const timestamp = Date.now();
    const filenameWithTimestamp = `${path.parse(file.originalname).name}_${timestamp}${path.extname(file.originalname)}`;
    const filePath = path.join(deepTopicPath, filenameWithTimestamp);
    fs.writeFileSync(filePath, file.buffer);

    // If zip, extract to folder named after filename+timestamp
    if (
      file.mimetype === 'application/zip' ||
      file.originalname.endsWith('.zip')
    ) {
      const extractedFolder = path.join(
        deepTopicPath,
        `${path.parse(file.originalname).name}_${timestamp}`,
      );
      await this.extractZip(filePath, extractedFolder);
      // Remove the original zip file after extraction
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
      return {
        message: 'Zip file uploaded, extracted, and removed successfully',
        extractedFolder,
      };
    }
    return { message: 'File uploaded successfully', path: filePath };
  }

  /**
   * Extracts a zip file to the target directory
   */
  private async extractZip(
    zipFilePath: string,
    targetDir: string,
  ): Promise<void> {
    if (!fs.existsSync(targetDir)) {
      fs.mkdirSync(targetDir, { recursive: true });
    }
    await fs
      .createReadStream(zipFilePath)
      .pipe(unzipper.Extract({ path: targetDir }))
      .promise();
  }

  async getFiles(
    subTopicId: string,
    deepTopicId: string,
    user: any,
    actionType: ActionType,
  ) {
    this.validateUser(user);

    const baseDir = this.getBaseDir(actionType);
    const deepTopicPath = this.getDeepTopicPath(
      actionType,
      subTopicId,
      deepTopicId,
    );

    const results: any[] = [];
    const addedFiles = new Set<string>();

    // 1. Check nested directory: uploads/{baseDir}/{subTopicId}/{deepTopicId}
    if (fs.existsSync(deepTopicPath)) {
      const items = fs.readdirSync(deepTopicPath);
      for (const item of items) {
        const itemPath = path.join(deepTopicPath, item);
        const stats = fs.statSync(itemPath);
        let staticUrl = null;

        if (stats.isDirectory()) {
          staticUrl = `/uploads/${baseDir}/${subTopicId}/${deepTopicId}/${item}/build/index.html`;
        } else {
          staticUrl = `/uploads/${baseDir}/${subTopicId}/${deepTopicId}/${item}`;
        }

        results.push({
          filename: item,
          encoded_filename: this.encodeFilename(item),
          isDirectory: stats.isDirectory(),
          size: stats.size,
          createdAt: stats.birthtime,
          staticUrl,
        });
        addedFiles.add(item);
      }
    }

    // 2. Query DeepTopic database record for simulation_url (true mapped simulation/video)
    try {
      const numericDeepTopicId = parseInt(deepTopicId, 10);
      if (!isNaN(numericDeepTopicId)) {
        const dt = await this.deepTopicRepo.findOne({
          where: { id: numericDeepTopicId },
        });

        if (dt && dt.simulation_url) {
          const simUrl = dt.simulation_url.trim();
          const isMatchingType =
            (actionType === ActionType.Simulation &&
              (simUrl.includes('/simulations/') ||
                simUrl.endsWith('.html') ||
                simUrl.endsWith('.zip'))) ||
            (actionType === ActionType.Video &&
              (simUrl.includes('/videos/') ||
                simUrl.match(/\.(mp4|webm|ogg|mov)$/i)));

          if (isMatchingType) {
            const relativePart = simUrl.replace(/^\/?uploads\//, '');
            const diskPath = path.join(uploadsBaseDir, relativePart);
            const fileNameOnly = path.basename(simUrl);

            if (fs.existsSync(diskPath) && !addedFiles.has(fileNameOnly)) {
              const stats = fs.statSync(diskPath);
              results.push({
                filename: fileNameOnly,
                encoded_filename: this.encodeFilename(fileNameOnly),
                isDirectory: stats.isDirectory(),
                size: stats.size,
                createdAt: stats.birthtime,
                staticUrl: simUrl.startsWith('/') ? simUrl : `/${simUrl}`,
              });
              addedFiles.add(fileNameOnly);
            }
          }
        }
      }
    } catch (err) {
      console.warn('Error querying deep topic simulation_url:', err);
    }

    // Show learners the deep topic name rather than the stored file name.
    // With several files, number them so they stay distinguishable.
    try {
      const numericDeepTopicId = parseInt(deepTopicId, 10);
      const dt = isNaN(numericDeepTopicId)
        ? null
        : await this.deepTopicRepo.findOne({
            where: { id: numericDeepTopicId },
          });
      if (dt?.name) {
        results.forEach((r, i) => {
          r.display_name =
            results.length > 1 ? `${dt.name} (${i + 1})` : dt.name;
        });
      }
    } catch (err) {
      console.warn('Error resolving deep topic name:', err);
    }

    return results;
  }

  async streamFile(
    subTopicId: string,
    deepTopicId: string,
    user: any,
    actionType: ActionType,
    filename: string,
    res: any,
  ) {
    this.validateUser(user);

    const baseDir = this.getBaseDir(actionType);
    const deepTopicPath = this.getDeepTopicPath(
      actionType,
      subTopicId,
      deepTopicId,
    );
    const directBasePath = path.join(uploadsBaseDir, baseDir);

    const decodedFilename = this.decodeFilename(filename);
    this.assertPlainName(decodedFilename);
    let resolvedPath = path.join(deepTopicPath, decodedFilename);

    // If not in nested path, check direct base directory
    if (!fs.existsSync(resolvedPath)) {
      const directPath = path.join(directBasePath, decodedFilename);
      if (fs.existsSync(directPath)) {
        resolvedPath = directPath;
      }
    }

    // If requestedPath is a directory, serve build/index.html inside it
    if (
      fs.existsSync(resolvedPath) &&
      fs.statSync(resolvedPath).isDirectory()
    ) {
      const buildIndexPath = path.join(resolvedPath, 'build', 'index.html');
      if (fs.existsSync(buildIndexPath)) {
        resolvedPath = buildIndexPath;
      } else {
        throw new NotFoundException('Simulation build index.html not found');
      }
    } else if (!fs.existsSync(resolvedPath)) {
      throw new NotFoundException('File not found');
    }

    const stream = fs.createReadStream(resolvedPath);
    const ext = path.extname(resolvedPath).toLowerCase();

    // Set headers
    res.setHeader('Content-Type', this.getContentType(ext));
    res.setHeader(
      'Content-Disposition',
      `inline; filename="${path.basename(resolvedPath)}"`,
    );
    res.setHeader('Cache-Control', this.getCacheControl(ext));
    res.setHeader('Access-Control-Allow-Origin', '*');

    stream.pipe(res);
  }

  async deleteFile(
    subTopicId: string,
    deepTopicId: string,
    user: any,
    actionType: ActionType,
    filename: string,
  ) {
    if (!user || !user.id) {
      throw new Error('Authenticated user is required');
    }

    const baseDir = this.getBaseDir(actionType);
    const deepTopicPath = this.getDeepTopicPath(
      actionType,
      subTopicId,
      deepTopicId,
    );

    this.assertPlainName(filename);
    // New structure: /uploads/{type}/{sub_topic_id}/{deep_topic_id}/{filename}
    const filePath = path.join(deepTopicPath, filename);

    if (!fs.existsSync(filePath)) {
      throw new NotFoundException('File not found');
    }

    // Delete file or directory recursively
    const stats = fs.statSync(filePath);
    if (stats.isDirectory()) {
      // Remove directory recursively (for simulation folders)
      fs.rmSync(filePath, { recursive: true, force: true });
    } else {
      // Remove single file
      fs.unlinkSync(filePath);
    }

    // Check if deepTopicId directory is now empty, and delete if so
    if (fs.existsSync(deepTopicPath)) {
      const remainingFiles = fs.readdirSync(deepTopicPath);
      if (remainingFiles.length === 0) {
        fs.rmdirSync(deepTopicPath);

        // Also check if subTopicId directory is empty
        const subTopicPath = path.join(uploadsBaseDir, baseDir, subTopicId);
        if (fs.existsSync(subTopicPath)) {
          const remainingSubTopics = fs.readdirSync(subTopicPath);
          if (remainingSubTopics.length === 0) {
            fs.rmdirSync(subTopicPath);
          }
        }
      }
    }

    return { message: 'File deleted successfully' };
  }
}
