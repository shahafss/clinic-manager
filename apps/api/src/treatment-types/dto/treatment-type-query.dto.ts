import { schemas } from '@clinic/shared';
import { createZodDto } from 'nestjs-zod';

export class TreatmentTypeQueryDto extends createZodDto(schemas.treatmentTypeQuerySchema) {}
