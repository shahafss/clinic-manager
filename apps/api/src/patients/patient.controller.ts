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
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

import { ConfirmAttachmentDto } from './dto/confirm-attachment.dto';
import { CreatePatientDto } from './dto/create-patient.dto';
import { PatientQueryDto } from './dto/patient-query.dto';
import { PresignAttachmentDto } from './dto/presign-attachment.dto';
import { UpdatePatientDto } from './dto/update-patient.dto';
import { PatientService } from './patient.service';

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
  ): Promise<schemas.AttachmentDownloadResponse> {
    return this.patientService.createAttachmentDownloadUrl(id, attachmentId);
  }
}
