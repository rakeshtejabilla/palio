import {
  Controller,
  Post,
  UploadedFile,
  UseInterceptors,
  UseGuards,
  Body,
  BadRequestException,
  Req,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/guards/roles.decorator';
import { FileInterceptor } from '@nestjs/platform-express';
import { BatchService } from '../batch/batch.service';
import { AuthenticatedUser } from '../../common/types';
import * as csv from 'csv-parse/sync';

interface CsvRecord {
  email: string;
  first_name: string;
  last_name: string;
  password: string;
  batch_id: string;
  academic_year: string;
  class_id: number;
}

interface UploadCsvBody {
  batchId: string;
  academicYear: string;
  classId: number;
}

@Controller('users')
export class UserController {
  constructor(private readonly batchService: BatchService) {}
  @Post('upload-csv')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher')
  @UseInterceptors(FileInterceptor('file'))
  async uploadStudentsCsv(
    @UploadedFile() file: Express.Multer.File,
    @Body() body: UploadCsvBody,
    @Req() req: { user: AuthenticatedUser },
  ): Promise<{
    batchId: string;
    batchName: string;
    academic_year: string;
    classId: number;
    records: CsvRecord[];
  }> {
    const { batchId, academicYear, classId } = body;

    if (!batchId) {
      throw new BadRequestException('batchId is required');
    }

    if (!academicYear) {
      throw new BadRequestException('academicYear is required');
    }

    if (!classId) {
      throw new BadRequestException('classId is required');
    }

    // Validate academic year format (e.g., "2024-2025", "2023-2024")
    const academicYearRegex = /^\d{4}-\d{4}$/;
    if (!academicYearRegex.test(academicYear)) {
      throw new BadRequestException(
        'academicYear must be in format YYYY-YYYY (e.g., "2024-2025")',
      );
    }

    // Validate academic year logic (second year should be first year + 1)
    const [startYear, endYear] = academicYear.split('-').map(Number);
    const expectedEndYear = startYear + 1;
    if (endYear !== expectedEndYear) {
      throw new BadRequestException(
        'Invalid academic year format. End year should be start year + 1 (e.g., "2024-2025")',
      );
    }

    if (!file) {
      throw new BadRequestException('CSV file is required');
    }

    // Fetch batch details to get the batch name
    const batch = await this.batchService.findById(batchId, req.user);

    if (!batch) {
      throw new BadRequestException('Batch not found');
    }

    const csvString = file.buffer.toString('utf-8');
    let records: CsvRecord[];
    try {
      records = csv.parse(csvString, {
        columns: true,
        bom: true, // Excel's "CSV UTF-8" format starts with a BOM
        skip_empty_lines: true,
        trim: true,
      });
    } catch (error) {
      throw new BadRequestException('Invalid CSV format');
    }

    if (records.length === 0) {
      throw new BadRequestException('CSV file is empty');
    }

    // Validate required columns
    const requiredColumns = ['email', 'first_name', 'last_name', 'password'];
    const missingColumns = requiredColumns.filter(
      (column) => !Object.keys(records[0]).includes(column),
    );
    if (missingColumns.length > 0) {
      throw new BadRequestException(
        `Missing required columns: ${missingColumns.join(', ')}`,
      );
    }

    // Add batch_id, academic_year, and class_id to each record
    records = records.map((record) => ({
      ...record,
      batch_id: batchId,
      academic_year: academicYear,
      class_id: Number(classId),
    }));

    return {
      batchId,
      batchName: batch.name,
      academic_year: academicYear,
      classId,
      records,
    };
  }
}
