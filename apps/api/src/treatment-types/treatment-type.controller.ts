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

import { CreateTreatmentTypeDto } from './dto/create-treatment-type.dto';
import { TreatmentTypeQueryDto } from './dto/treatment-type-query.dto';
import { UpdateTreatmentTypeDto } from './dto/update-treatment-type.dto';
import { TreatmentTypeService } from './treatment-type.service';

/**
 * Treatment type HTTP surface. Routing and DTO binding only — all business
 * logic and tenant scoping live in `TreatmentTypeService`.
 */
@ApiTags('treatment-types')
@ApiBearerAuth()
@Controller('treatment-types')
export class TreatmentTypeController {
  constructor(private readonly treatmentTypeService: TreatmentTypeService) {}

  @Get()
  list(@Query() query: TreatmentTypeQueryDto): Promise<schemas.TreatmentTypeResponse[]> {
    return this.treatmentTypeService.list(query.includeInactive);
  }

  @Get(':id')
  getById(@Param('id') id: string): Promise<schemas.TreatmentTypeResponse> {
    return this.treatmentTypeService.getById(id);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() dto: CreateTreatmentTypeDto): Promise<schemas.TreatmentTypeResponse> {
    return this.treatmentTypeService.create(dto);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() dto: UpdateTreatmentTypeDto,
  ): Promise<schemas.TreatmentTypeResponse> {
    return this.treatmentTypeService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  deactivate(@Param('id') id: string): Promise<schemas.TreatmentTypeResponse> {
    return this.treatmentTypeService.deactivate(id);
  }
}
