import { schemas } from '@clinic/shared';
import { createZodDto } from 'nestjs-zod';

export class AgendaQueryDto extends createZodDto(schemas.dashboardAgendaQuerySchema) {}
