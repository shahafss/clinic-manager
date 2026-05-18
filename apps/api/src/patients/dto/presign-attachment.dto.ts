import { schemas } from '@clinic/shared';
import { createZodDto } from 'nestjs-zod';

export class PresignAttachmentDto extends createZodDto(schemas.presignRequestSchema) {}
