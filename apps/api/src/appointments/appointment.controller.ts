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

import { CurrentUser, type JwtPayload } from '../auth/decorators/current-user.decorator';

import { AppointmentService } from './appointment.service';
import { AppointmentQueryDto } from './dto/appointment-query.dto';
import { AppointmentStatusDto } from './dto/appointment-status.dto';
import { CreateAppointmentDto } from './dto/create-appointment.dto';
import { UpdateAppointmentDto } from './dto/update-appointment.dto';

@ApiTags('appointments')
@ApiBearerAuth()
@Controller('appointments')
export class AppointmentController {
  constructor(private readonly appointmentService: AppointmentService) {}

  @Get()
  list(@Query() query: AppointmentQueryDto): Promise<schemas.AppointmentResponse[]> {
    return this.appointmentService.list(query.from, query.to, query.patientId);
  }

  @Get(':id')
  getById(@Param('id') id: string): Promise<schemas.AppointmentResponse> {
    return this.appointmentService.getById(id);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(
    @CurrentUser() user: JwtPayload,
    @Body() dto: CreateAppointmentDto,
  ): Promise<schemas.AppointmentResponse | schemas.RecurringAppointmentResponse> {
    return this.appointmentService.create(user.sub, dto);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() dto: UpdateAppointmentDto,
  ): Promise<schemas.AppointmentResponse> {
    return this.appointmentService.update(id, dto);
  }

  @Post(':id/status')
  @HttpCode(HttpStatus.OK)
  applyStatus(
    @Param('id') id: string,
    @Body() dto: AppointmentStatusDto,
  ): Promise<schemas.AppointmentResponse> {
    return this.appointmentService.applyStatus(id, dto.status);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  remove(@Param('id') id: string): Promise<schemas.AppointmentResponse> {
    return this.appointmentService.softDelete(id);
  }
}
