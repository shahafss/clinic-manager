import { schemas } from '@clinic/shared';
import { createZodDto } from 'nestjs-zod';

export class UpdateAppointmentDto extends createZodDto(schemas.updateAppointmentSchema) {}
