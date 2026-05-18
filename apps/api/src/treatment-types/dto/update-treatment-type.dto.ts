import { schemas } from '@clinic/shared';
import { createZodDto } from 'nestjs-zod';

export class UpdateTreatmentTypeDto extends createZodDto(schemas.updateTreatmentTypeSchema) {}
