import {
  Controller,
  Get,
  Query,
  Res,
  NotFoundException,
  Post,
  UploadedFile,
  UseInterceptors,
  Body,
  UseGuards,
  BadRequestException,
  Req,
  Optional,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { FileInterceptor } from '@nestjs/platform-express';
import * as path from 'path';
import * as fs from 'fs';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/guards/roles.decorator';
import { CloudCurriculumService } from './curriculum.service';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const archiver = require('archiver');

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

  /** Counts and allocated schools of one subject ("View Details") */
  @Get('subject-details')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('superadmin')
  async subjectDetails(@Query('subject_id') subjectId: string): Promise<any> {
    const o = await this.getOverview(subjectId);
    const media = o.deepTopics.map((d) => mediaKind(d.simulation_url));
    return {
      subject_id: o.subject.id,
      subject_name: o.subject.name,
      class_name: o.subject.class?.name ?? null,
      topics: o.topics.length,
      sub_topics: o.subTopics.length,
      deep_topics: o.deepTopics.length,
      questions: o.questions.length,
      simulations: media.filter((k) => k === 'simulation').length,
      videos: media.filter((k) => k === 'video').length,
      missing_files: o.deepTopics.filter(
        (d) => d.simulation_url && !uploadPath(d.simulation_url),
      ).length,
      pdf: o.subject.pdf_url
        ? { url: o.subject.pdf_url, available: !!uploadPath(o.subject.pdf_url) }
        : null,
      schools: o.schools,
    };
  }

  /**
   * One subject as a zip ("Export Curriculum"): curriculum.json,
   * curriculum.csv, questions.csv (Bulk Import columns) and the subject's
   * simulation, video and PDF files.
   */
  @Get('subject-export')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('superadmin')
  async subjectExport(
    @Query('subject_id') subjectId: string,
    @Res() res: Response,
  ): Promise<void> {
    const o = await this.getOverview(subjectId);
    const { subject, topics, subTopics, deepTopics, questions, blooms, schools } = o;
    const className = subject.class?.name ?? '';
    const bloomName = new Map(blooms.map((b) => [b.id, b.name]));

    // Files to include, each under a unique name in the zip
    const files: { zipPath: string; diskPath: string }[] = [];
    const usedNames = new Set<string>();
    const addFile = (url: string | null | undefined, folder: string): string | null => {
      const disk = uploadPath(url);
      if (!disk) return null;
      let name = path.basename(disk);
      for (let i = 2; usedNames.has(`${folder}/${name}`); i++) {
        name = `${path.parse(disk).name}_${i}${path.extname(disk)}`;
      }
      usedNames.add(`${folder}/${name}`);
      const zipPath = `files/${folder}/${name}`;
      files.push({ zipPath, diskPath: disk });
      return zipPath;
    };

    const pdfFile = addFile(subject.pdf_url, 'pdf');
    const deepInfo = new Map<number, { kind: string | null; file: string | null }>();
    for (const d of deepTopics) {
      const kind = mediaKind(d.simulation_url);
      deepInfo.set(d.id, {
        kind,
        file: kind ? addFile(d.simulation_url, kind === 'video' ? 'videos' : 'simulations') : null,
      });
    }

    const subById = new Map(subTopics.map((s) => [s.id, s]));
    const topicById = new Map(topics.map((t) => [t.id, t]));
    const qCount = new Map<number, number>();
    questions.forEach((q) => qCount.set(q.deep_topic_id, (qCount.get(q.deep_topic_id) || 0) + 1));

    const tree = {
      exported_at: new Date().toISOString(),
      class: className,
      subject: subject.name,
      pdf: pdfFile,
      allocated_schools: schools.map((s) => s.name),
      counts: {
        topics: topics.length,
        sub_topics: subTopics.length,
        deep_topics: deepTopics.length,
        questions: questions.length,
      },
      topics: topics.map((t) => ({
        name: t.name,
        sub_topics: subTopics
          .filter((s) => s.topic_id === t.id)
          .map((s) => ({
            name: s.name,
            deep_topics: deepTopics
              .filter((d) => d.sub_topic_id === s.id)
              .map((d) => ({
                name: d.name,
                media_type: deepInfo.get(d.id)?.kind ?? null,
                media_file: deepInfo.get(d.id)?.file ?? null,
                questions: qCount.get(d.id) || 0,
              })),
          })),
      })),
    };

    const path3 = (deepTopicId: number) => {
      const d = deepTopics.find((x) => x.id === deepTopicId);
      const s = d && subById.get(d.sub_topic_id);
      const t = s && topicById.get(s.topic_id);
      return [t?.name ?? '', s?.name ?? '', d?.name ?? ''];
    };

    const curriculumCsv = toCsv([
      ['Topic', 'Subtopic', 'Deep Topic', 'Media Type', 'Media File', 'Questions'],
      ...deepTopics.map((d) => [
        ...path3(d.id),
        deepInfo.get(d.id)?.kind ?? '',
        deepInfo.get(d.id)?.file ?? '',
        qCount.get(d.id) || 0,
      ]),
    ]);

    // Same columns as the Bulk Import template, after the location columns
    const questionsCsv = toCsv([
      [
        'Topic', 'Subtopic', 'Deep Topic', 'Question', 'Option A', 'Option B',
        'Option C', 'Option D', 'Correct Answer', 'Difficulty', 'Blooms ID',
        'Blooms Level', 'Label 1', 'Label 2', 'Label 3', 'Label 4', 'Solution',
      ],
      ...questions.map((q) => {
        const opts = Array.isArray(q.options) ? q.options : [];
        return [
          ...path3(q.deep_topic_id),
          q.question, opts[0] ?? '', opts[1] ?? '', opts[2] ?? '', opts[3] ?? '',
          q.answer ?? '', q.difficulty_level ?? '', q.blooms_id ?? '',
          bloomName.get(q.blooms_id) ?? '', q.label1 ?? '', q.label2 ?? '',
          q.label3 ?? '', q.label4 ?? '', q.solution ?? '',
        ];
      }),
    ]);

    const missing = deepTopics.filter(
      (d) => d.simulation_url && !deepInfo.get(d.id)?.file,
    ).length + (subject.pdf_url && !pdfFile ? 1 : 0);
    const readme = [
      `Palio curriculum export`,
      `Class: ${className}`,
      `Subject: ${subject.name}`,
      `Exported: ${tree.exported_at}`,
      ``,
      `curriculum.json  Topics > sub-topics > deep topics, with their files`,
      `curriculum.csv   One row per deep topic (opens in Excel)`,
      `questions.csv    All practice questions. The columns from "Question"`,
      `                 onwards match the Bulk Import template.`,
      `files/           Simulations, videos and the subject PDF`,
      missing ? `\nNote: ${missing} linked file(s) were not found on the server and are not included.` : '',
    ].join('\r\n');

    const zipName = `${safeName(className)}_${safeName(subject.name)}_curriculum.zip`;
    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', `attachment; filename="${zipName}"`);

    const archive = archiver('zip', { zlib: { level: 6 } });
    archive.on('error', (err: Error) => res.destroy(err));
    archive.pipe(res);
    archive.append(readme, { name: 'README.txt' });
    archive.append(JSON.stringify(tree, null, 2), { name: 'curriculum.json' });
    archive.append(curriculumCsv, { name: 'curriculum.csv' });
    archive.append(questionsCsv, { name: 'questions.csv' });
    // Videos are already compressed
    for (const f of files) {
      archive.file(f.diskPath, { name: f.zipPath, store: f.zipPath.startsWith('files/videos/') });
    }
    await archive.finalize();
  }

  private async getOverview(subjectId: string) {
    const id = /^\d+$/.test(subjectId ?? '') ? parseInt(subjectId, 10) : 0;
    if (!id) throw new BadRequestException('subject_id must be a number');
    if (!this.curriculumService) throw new NotFoundException('Curriculum is not available');
    return this.curriculumService.getSubjectOverview(id);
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

/** Disk path of an existing uploaded file, only inside the uploads folder */
function uploadPath(url?: string | null): string | null {
  if (!url?.startsWith('/uploads/')) return null;
  const root = path.resolve(uploadsBaseDir);
  const full = path.resolve(root, url.replace(/^\/uploads\//, ''));
  if (!full.startsWith(root + path.sep)) return null;
  try {
    return fs.statSync(full).isFile() ? full : null;
  } catch {
    return null;
  }
}

/** A deep topic holds either a simulation or a video in simulation_url */
function mediaKind(url?: string | null): 'simulation' | 'video' | null {
  if (!url) return null;
  if (url.includes('/videos/') || /\.(mp4|webm|ogg|mov|mkv|avi)$/i.test(url)) return 'video';
  return 'simulation';
}

function safeName(s: string): string {
  return (s || 'export').trim().replace(/[^a-zA-Z0-9-]+/g, '_').replace(/^_+|_+$/g, '') || 'export';
}

/** CSV with a BOM, so Excel shows Telugu/Hindi text correctly */
function toCsv(rows: any[][]): string {
  const cell = (v: any) => {
    const t = v === null || v === undefined ? '' : String(v);
    return /[",\r\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t;
  };
  return '\uFEFF' + rows.map((r) => r.map(cell).join(',')).join('\r\n') + '\r\n';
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
