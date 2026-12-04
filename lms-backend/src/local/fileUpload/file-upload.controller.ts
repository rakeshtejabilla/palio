import {
  Controller,
  Post,
  UploadedFile,
  UseInterceptors,
  Body,
  UseGuards,
  BadRequestException,
  Req,
  Get,
  Query,
  Res,
  ParseEnumPipe,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { FileInterceptor } from '@nestjs/platform-express';
import { FileUploadService } from './file-upload.service';
import { AuthenticatedUser } from '../../common/types';

export enum ActionType {
  Simulation = 'simulation',
  Video = 'video',
  Others = 'others',
}

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/guards/roles.decorator';

@Controller('files')
export class FileUploadController {
  constructor(private readonly fileUploadService: FileUploadService) {}

  @Get('view')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher', 'student')
  async viewFile(
    @Query('sub_topic_id') subTopicId: string,
    @Query('deep_topic_id') deepTopicId: string,
    @Query('action_type', new ParseEnumPipe(ActionType)) actionType: ActionType,
    @Query('filename') filename: string,
    @Req() req: Request & { user: AuthenticatedUser },
    @Res() res: Response,
  ): Promise<any> {
    if (!subTopicId) {
      throw new BadRequestException('sub_topic_id is required');
    }
    if (!deepTopicId) {
      throw new BadRequestException('deep_topic_id is required');
    }
    if (!filename) {
      throw new BadRequestException('filename is required');
    }

    return this.fileUploadService.streamFile(
      subTopicId,
      deepTopicId,
      req.user,
      actionType,
      filename,
      res,
    );
  }

  @Post('upload')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @UseInterceptors(FileInterceptor('file'))
  async uploadFile(
    @UploadedFile() file: Express.Multer.File,
    @Body('sub_topic_id') subTopicId: string,
    @Body('deep_topic_id') deepTopicId: string,
    @Body('action_type', new ParseEnumPipe(ActionType)) actionType: ActionType,
    @Req() req: Request & { user: AuthenticatedUser },
  ): Promise<any> {
    if (!subTopicId) {
      throw new BadRequestException('sub_topic_id is required');
    }
    if (!deepTopicId) {
      throw new BadRequestException('deep_topic_id is required');
    }
    if (!file) {
      throw new BadRequestException('File is required');
    }

    return this.fileUploadService.handleFileUpload(
      file,
      subTopicId,
      deepTopicId,
      req.user,
      actionType,
    );
  }

  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'teacher', 'student')
  async getFiles(
    @Query('sub_topic_id') subTopicId: string,
    @Query('deep_topic_id') deepTopicId: string,
    @Query('action_type', new ParseEnumPipe(ActionType)) actionType: ActionType,
    @Req() req: Request & { user: AuthenticatedUser },
  ): Promise<any> {
    if (!subTopicId) {
      throw new BadRequestException('sub_topic_id is required');
    }
    if (!deepTopicId) {
      throw new BadRequestException('deep_topic_id is required');
    }

    return this.fileUploadService.getFiles(
      subTopicId,
      deepTopicId,
      req.user,
      actionType,
    );
  }

  @Post('delete')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  async deleteFile(
    @Body('sub_topic_id') subTopicId: string,
    @Body('deep_topic_id') deepTopicId: string,
    @Body('action_type', new ParseEnumPipe(ActionType)) actionType: ActionType,
    @Body('filename') filename: string,
    @Req() req: Request & { user: AuthenticatedUser },
  ): Promise<any> {
    if (!subTopicId) {
      throw new BadRequestException('sub_topic_id is required');
    }
    if (!deepTopicId) {
      throw new BadRequestException('deep_topic_id is required');
    }
    if (!filename) {
      throw new BadRequestException('filename is required');
    }
    return this.fileUploadService.deleteFile(
      subTopicId,
      deepTopicId,
      req.user,
      actionType,
      filename,
    );
  }
}
