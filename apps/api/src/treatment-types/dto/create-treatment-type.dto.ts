import { schemas } from '@clinic/shared';
import { createZodDto } from 'nestjs-zod';

export class CreateTreatmentTypeDto extends createZodDto(schemas.createTreatmentTypeSchema) {}
