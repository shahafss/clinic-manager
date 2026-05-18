import { schemas } from '@clinic/shared';
import { createZodDto } from 'nestjs-zod';

export class PatientQueryDto extends createZodDto(schemas.patientQuerySchema) {}
