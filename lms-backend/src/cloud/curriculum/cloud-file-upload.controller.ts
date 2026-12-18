import {
  Controller,
  Post,
  UploadedFile,
  UseInterceptors,
  Body,
  UseGuards,
  BadRequestException,
  Req,
  Optional,
} from '@nestjs/common';
import { Request } from 'express';
import { FileInterceptor } from '@nestjs/platform-express';
import * as path from 'path';
import * as fs from 'fs';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/guards/roles.decorator';
import { CloudCurriculumService } from './curriculum.service';

const uploadsBaseDir =
  process.env.UPLOADS_DIRECTORY || path.join(__dirname, '../../../../uploads');

@Controller('cloud/files')
export class CloudFileUploadController {
  constructor(@Optional() private readonly curriculumService?: CloudCurriculumService) {}

  @Post('upload-simulation')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('superadmin')
  @UseInterceptors(FileInterceptor('file'))
  async uploadSimulation(
    @UploadedFile() file: Express.Multer.File,
    @Body('deep_topic_id') deepTopicId: string,
    @Req() req: Request,
  ): Promise<any> {
    if (!deepTopicId) {
      throw new BadRequestException('deep_topic_id is required');
    }
    if (!file) {
      throw new BadRequestException('File is required');
    }

    const numericId = parseInt(deepTopicId, 10);
    const originalName = file.originalname || 'file';
    const ext = path.extname(originalName).toLowerCase();

    // Determine whether this is a video or simulation (HTML)
    const videoExtensions = ['.mp4', '.webm', '.ogg', '.mov', '.mkv', '.avi'];
    const isVideo =
      videoExtensions.includes(ext) ||
      (file.mimetype && file.mimetype.startsWith('video/'));

    const subfolder = isVideo ? 'videos' : 'simulations';
    const targetDir = path.join(uploadsBaseDir, subfolder);

    if (!fs.existsSync(targetDir)) {
      fs.mkdirSync(targetDir, { recursive: true });
    }

    // Name the file after its deep topic: <Deep_Topic_Name>_<deep_topic_id>_<timestamp><ext>
    // (id keeps names unique across topics; timestamp makes a re-upload a new URL,
    // because these files are served with a 1-year browser cache)
    const deepTopic = await this.curriculumService.findDeepTopicById(numericId);
    const safeTopicName =
      (deepTopic.name || 'simulation')
        .trim()
        .replace(/[^a-zA-Z0-9-]+/g, '_')
        .replace(/^_+|_+$/g, '')
        .slice(0, 80) || 'simulation';
    const safeExt = ext.replace(/[^a-z0-9.]/g, '');
    const fileName = `${safeTopicName}_${numericId}_${Date.now()}${safeExt}`;
    const filePath = path.join(targetDir, fileName);

    // Write single file
    fs.writeFileSync(filePath, file.buffer);

    const simulationUrl = `/uploads/${subfolder}/${fileName}`;

    // Automatically update deep topic record
    await this.curriculumService.updateDeepTopicSimulation(
      numericId,
      simulationUrl,
    );

    return {
      success: true,
      message: `${isVideo ? 'Video' : 'Simulation'} uploaded and linked successfully`,
      deep_topic_id: numericId,
      simulation_url: simulationUrl,
      file_type: isVideo ? 'video' : 'simulation',
    };
  }

  @Post('delete-simulation')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('superadmin')
  async deleteSimulation(
    @Body('deep_topic_id') deepTopicId: string,
    @Body('simulation_url') simulationUrl?: string,
  ): Promise<any> {
    if (!deepTopicId) {
      throw new BadRequestException('deep_topic_id is required');
    }
    const numericId = parseInt(deepTopicId, 10);

    // Delete the actual file from disk if URL is provided
    if (simulationUrl) {
      try {
        // simulationUrl is like /uploads/videos/3_123_file.mp4 or /uploads/simulations/3_123_file.html
        // Strip leading slash and resolve against uploadsBaseDir parent
        const relativePath = simulationUrl.replace(/^\/uploads\//, '');
        const filePath = path.join(uploadsBaseDir, relativePath);
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
      } catch (err) {
        // Log but don't fail – DB record still gets cleared
        console.warn(`Failed to delete file for deep topic ${numericId}:`, err.message);
      }
    }

    // Clear simulation_url in DB
    await this.curriculumService.updateDeepTopicSimulation(numericId, null);

    return {
      success: true,
      message: 'Simulation removed successfully',
      deep_topic_id: numericId,
    };
  }

  /** Study PDF for a subject; a re-upload replaces the old file */
  @Post('upload-subject-pdf')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('superadmin')
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: 200 * 1024 * 1024 } }))
  async uploadSubjectPdf(
    @UploadedFile() file: Express.Multer.File,
    @Body('subject_id') subjectId: string,
  ): Promise<any> {
    const id = parseInt(subjectId, 10);
    if (!id) throw new BadRequestException('subject_id is required');
    if (!file) throw new BadRequestException('File is required');
    const isPdf =
      path.extname(file.originalname || '').toLowerCase() === '.pdf' &&
      file.buffer.subarray(0, 5).toString() === '%PDF-';
    if (!isPdf) throw new BadRequestException('Please choose a PDF file.');

    const subject = await this.curriculumService.findSubjectById(id);
    if (!subject) throw new BadRequestException('Subject not found');

    const dir = path.join(uploadsBaseDir, 'subject-pdfs');
    fs.mkdirSync(dir, { recursive: true });
    const safeName =
      (subject.name || 'subject')
        .trim()
        .replace(/[^a-zA-Z0-9-]+/g, '_')
        .replace(/^_+|_+$/g, '')
        .slice(0, 80) || 'subject';
    // Timestamp makes a re-upload a new URL (files are cached for a year)
    const fileName = `${safeName}_${id}_${Date.now()}.pdf`;
    fs.writeFileSync(path.join(dir, fileName), file.buffer);
    removeUpload(subject.pdf_url);

    const pdfUrl = `/uploads/subject-pdfs/${fileName}`;
    await this.curriculumService.updateSubjectPdf(id, pdfUrl);
    return { success: true, subject_id: id, pdf_url: pdfUrl };
  }

  @Post('delete-subject-pdf')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('superadmin')
  async deleteSubjectPdf(@Body('subject_id') subjectId: string): Promise<any> {
    const id = parseInt(subjectId, 10);
    if (!id) throw new BadRequestException('subject_id is required');
    const subject = await this.curriculumService.findSubjectById(id);
    if (!subject) throw new BadRequestException('Subject not found');
    removeUpload(subject.pdf_url);
    await this.curriculumService.updateSubjectPdf(id, null);
    return { success: true, subject_id: id };
  }
}

/** Deletes an uploaded file given its /uploads/... URL (ignores errors) */
function removeUpload(url?: string | null) {
  if (!url?.startsWith('/uploads/')) return;
  const rel = path.normalize(url.replace(/^\/uploads\//, '')).replace(/^(\.\.[/\\])+/, '');
  try {
    fs.rmSync(path.join(uploadsBaseDir, rel), { force: true });
  } catch {
    /* the link is cleared anyway */
  }
}
