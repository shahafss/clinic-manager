import { schemas } from '@clinic/shared';
import { createZodDto } from 'nestjs-zod';

export class AppointmentQueryDto extends createZodDto(schemas.appointmentQuerySchema) {}
