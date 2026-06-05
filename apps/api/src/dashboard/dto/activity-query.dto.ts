import { schemas } from '@clinic/shared';
import { createZodDto } from 'nestjs-zod';

export class ActivityQueryDto extends createZodDto(schemas.dashboardActivityQuerySchema) {}
