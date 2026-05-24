import { schemas } from '@clinic/shared';
import { createZodDto } from 'nestjs-zod';

export class ConfirmAttachmentDto extends createZodDto(schemas.confirmAttachmentRequestSchema) {}
