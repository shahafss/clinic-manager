import { schemas } from '@clinic/shared';
import { createZodDto } from 'nestjs-zod';

export class CreatePatientDto extends createZodDto(schemas.createPatientSchema) {}
