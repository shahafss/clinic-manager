import { type schemas } from '@clinic/shared';
import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  Req,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

import { CurrentUser, type JwtPayload } from '../auth/decorators/current-user.decorator';

import { ConfirmAttachmentDto } from './dto/confirm-attachment.dto';
import { CreatePatientDto } from './dto/create-patient.dto';
import { PatientQueryDto } from './dto/patient-query.dto';
import { PresignAttachmentDto } from './dto/presign-attachment.dto';
import { UpdatePatientDto } from './dto/update-patient.dto';
import { PatientService } from './patient.service';

import type { Request } from 'express';

/**
 * Patient mini-CRM HTTP surface. Routing and DTO binding only — all business
 * logic and tenant scoping live in `PatientService`.
 */
@ApiTags('patients')
@ApiBearerAuth()
@Controller('patients')
export class PatientController {
  constructor(private readonly patientService: PatientService) {}

  @Get()
  list(@Query() query: PatientQueryDto): Promise<schemas.PatientListResponse> {
    return this.patientService.list(query);
  }

  @Get(':id')
  getById(@Param('id') id: string): Promise<schemas.PatientResponse> {
    return this.patientService.getById(id);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() dto: CreatePatientDto): Promise<schemas.PatientResponse> {
    return this.patientService.create(dto);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdatePatientDto): Promise<schemas.PatientResponse> {
    return this.patientService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  softDelete(@Param('id') id: string): Promise<void> {
    return this.patientService.softDelete(id);
  }

  @Post(':id/attachments/presign')
  @HttpCode(HttpStatus.CREATED)
  presignAttachment(
    @Param('id') id: string,
    @Body() dto: PresignAttachmentDto,
  ): Promise<schemas.PresignResponse> {
    return this.patientService.presignAttachment(id, dto);
  }

  @Post(':id/attachments/confirm')
  @HttpCode(HttpStatus.CREATED)
  confirmAttachment(
    @Param('id') id: string,
    @Body() dto: ConfirmAttachmentDto,
  ): Promise<schemas.AttachmentResponse> {
    return this.patientService.confirmAttachment(id, dto);
  }

  @Get(':id/attachments')
  listAttachments(@Param('id') id: string): Promise<schemas.AttachmentResponse[]> {
    return this.patientService.listAttachments(id);
  }

  @Get(':id/attachments/:attachmentId/download-url')
  getAttachmentDownloadUrl(
    @Param('id') id: string,
    @Param('attachmentId') attachmentId: string,
    @CurrentUser() user: JwtPayload,
    @Req() req: Request,
  ): Promise<schemas.AttachmentDownloadResponse> {
    const userAgentHeader = req.headers['user-agent'];
    const userAgent = Array.isArray(userAgentHeader) ? userAgentHeader[0] : userAgentHeader;
    return this.patientService.createAttachmentDownloadUrl(id, attachmentId, {
      userId: user.sub,
      ...(req.ip !== undefined && { ipAddress: req.ip }),
      ...(userAgent !== undefined && { userAgent }),
    });
  }

  /**
   * M6.1 secure PHI inline-view URL. Audited on every successful call —
   * see `PatientService.createAttachmentViewUrl` for the audit-before-mint
   * contract.
   */
  @Get(':id/attachments/:attachmentId/view-url')
  getAttachmentViewUrl(
    @Param('id') id: string,
    @Param('attachmentId') attachmentId: string,
    @CurrentUser() user: JwtPayload,
    @Req() req: Request,
  ): Promise<schemas.AttachmentViewUrlResponse> {
    const userAgentHeader = req.headers['user-agent'];
    const userAgent = Array.isArray(userAgentHeader) ? userAgentHeader[0] : userAgentHeader;
    // exactOptionalPropertyTypes: omit undefined keys entirely rather than
    // passing them as `undefined`.
    return this.patientService.createAttachmentViewUrl(id, attachmentId, {
      userId: user.sub,
      ...(req.ip !== undefined && { ipAddress: req.ip }),
      ...(userAgent !== undefined && { userAgent }),
    });
  }

  /** 017 document delete: soft delete + audit row in one transaction. */
  @Delete(':id/attachments/:attachmentId')
  @HttpCode(HttpStatus.NO_CONTENT)
  deleteAttachment(
    @Param('id') id: string,
    @Param('attachmentId') attachmentId: string,
    @CurrentUser() user: JwtPayload,
    @Req() req: Request,
  ): Promise<void> {
    const userAgentHeader = req.headers['user-agent'];
    const userAgent = Array.isArray(userAgentHeader) ? userAgentHeader[0] : userAgentHeader;
    return this.patientService.deleteAttachment(id, attachmentId, {
      userId: user.sub,
      ...(req.ip !== undefined && { ipAddress: req.ip }),
      ...(userAgent !== undefined && { userAgent }),
    });
  }
}
