import {
  BadRequestException,
  Controller,
  Get,
  ParseEnumPipe,
  Query,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/guards/roles.decorator';
import { AuthenticatedUser } from '../../common/types';
import { ActionType } from '../../local/fileUpload/file-upload.controller';
import { FileUploadService } from '../../local/fileUpload/file-upload.service';

/**
 * Simulations and videos on the cloud site. Read only: all schools share these
 * files, so only the super admin changes them (cloud/files).
 */
@Controller('files')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin', 'teacher', 'student')
export class CloudFilesController {
  constructor(private readonly files: FileUploadService) {}

  @Get('view')
  async viewFile(
    @Query('sub_topic_id') subTopicId: string,
    @Query('deep_topic_id') deepTopicId: string,
    @Query('action_type', new ParseEnumPipe(ActionType)) actionType: ActionType,
    @Query('filename') filename: string,
    @Req() req: Request & { user: AuthenticatedUser },
    @Res() res: Response,
  ): Promise<any> {
    if (!filename) throw new BadRequestException('filename is required');
    this.checkIds(subTopicId, deepTopicId);
    return this.files.streamFile(
      subTopicId,
      deepTopicId,
      req.user,
      actionType,
      filename,
      res,
    );
  }

  @Get()
  async getFiles(
    @Query('sub_topic_id') subTopicId: string,
    @Query('deep_topic_id') deepTopicId: string,
    @Query('action_type', new ParseEnumPipe(ActionType)) actionType: ActionType,
    @Req() req: Request & { user: AuthenticatedUser },
  ): Promise<any> {
    this.checkIds(subTopicId, deepTopicId);
    return this.files.getFiles(subTopicId, deepTopicId, req.user, actionType);
  }

  private checkIds(...ids: string[]) {
    if (!ids.every((id) => /^\d+$/.test(id ?? ''))) {
      throw new BadRequestException(
        'sub_topic_id and deep_topic_id must be numbers',
      );
    }
  }
}
