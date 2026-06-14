import { schemas } from '@clinic/shared';
import { createZodDto } from 'nestjs-zod';

export class BirthdaysQueryDto extends createZodDto(schemas.dashboardBirthdaysQuerySchema) {}
