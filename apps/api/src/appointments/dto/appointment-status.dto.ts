import { schemas } from '@clinic/shared';
import { createZodDto } from 'nestjs-zod';

export class AppointmentStatusDto extends createZodDto(schemas.appointmentStatusUpdateSchema) {}
