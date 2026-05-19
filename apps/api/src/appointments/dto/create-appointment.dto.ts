import { schemas } from '@clinic/shared';
import { createZodDto } from 'nestjs-zod';

export class CreateAppointmentDto extends createZodDto(schemas.createAppointmentSchema) {}
