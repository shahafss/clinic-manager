import { type schemas } from '@clinic/shared';
import { Body, Controller, Get, HttpCode, HttpStatus, Param, Patch, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

import { CurrentUser, type JwtPayload } from '../auth/decorators/current-user.decorator';

import { CreateSoapNoteDto } from './dto/create-soap-note.dto';
import { UpdateSoapNoteDto } from './dto/update-soap-note.dto';
import { SoapNoteService } from './soap-note.service';

/** SOAP note HTTP surface. Routing and DTO binding only — all logic in SoapNoteService. */
@ApiTags('soap-notes')
@ApiBearerAuth()
@Controller()
export class SoapNoteController {
  constructor(private readonly soapNoteService: SoapNoteService) {}

  @Get('patients/:patientId/soap-notes')
  list(@Param('patientId') patientId: string): Promise<schemas.SoapNoteResponse[]> {
    return this.soapNoteService.list(patientId);
  }

  @Get('soap-notes/:id')
  getById(@Param('id') id: string): Promise<schemas.SoapNoteResponse> {
    return this.soapNoteService.getById(id);
  }

  @Post('patients/:patientId/soap-notes')
  @HttpCode(HttpStatus.CREATED)
  create(
    @Param('patientId') patientId: string,
    @CurrentUser() user: JwtPayload,
    @Body() dto: CreateSoapNoteDto,
  ): Promise<schemas.SoapNoteResponse> {
    return this.soapNoteService.create(patientId, user.sub, dto);
  }

  @Patch('soap-notes/:id')
  update(
    @Param('id') id: string,
    @Body() dto: UpdateSoapNoteDto,
  ): Promise<schemas.SoapNoteResponse> {
    return this.soapNoteService.update(id, dto);
  }
}
