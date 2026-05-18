import { z } from 'zod';

/** MIME types accepted for patient file attachments. */
export const ALLOWED_ATTACHMENT_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'application/pdf',
] as const;

/** Maximum attachment size: 10 MiB. */
export const MAX_ATTACHMENT_SIZE_BYTES = 10 * 1024 * 1024;

/**
 * Presigned-upload request. The MIME allowlist and size cap are enforced here
 * so an invalid request is rejected with 400 before any storage URL is issued.
 */
export const presignRequestSchema = z.object({
  fileName: z.string().trim().min(1, 'File name is required').max(255),
  mimeType: z.enum(ALLOWED_ATTACHMENT_MIME_TYPES, {
    errorMap: () => ({ message: 'Unsupported file type' }),
  }),
  sizeBytes: z
    .number()
    .int()
    .positive('File is empty')
    .max(MAX_ATTACHMENT_SIZE_BYTES, 'File exceeds the 10 MiB limit'),
});
export type PresignRequest = z.infer<typeof presignRequestSchema>;

export const presignResponseSchema = z.object({
  uploadUrl: z.string().url(),
  storageKey: z.string(),
});
export type PresignResponse = z.infer<typeof presignResponseSchema>;

export const attachmentResponseSchema = z.object({
  id: z.string(),
  patientId: z.string(),
  fileName: z.string(),
  storageKey: z.string(),
  mimeType: z.string(),
  sizeBytes: z.number().int(),
  uploadedAt: z.string(),
});
export type AttachmentResponse = z.infer<typeof attachmentResponseSchema>;
