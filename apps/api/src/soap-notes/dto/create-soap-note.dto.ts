import { schemas } from '@clinic/shared';
import { createZodDto } from 'nestjs-zod';

export class CreateSoapNoteDto extends createZodDto(schemas.createSoapNoteSchema) {}
