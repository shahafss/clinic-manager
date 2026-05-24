import { schemas } from '@clinic/shared';
import { createZodDto } from 'nestjs-zod';

export class UpdateSoapNoteDto extends createZodDto(schemas.updateSoapNoteSchema) {}
