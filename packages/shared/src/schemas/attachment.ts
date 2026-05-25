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

/**
 * Confirms a successful upload to object storage. Sent by the browser AFTER
 * the presigned PUT returned 2xx — only at this point does the API create
 * the DB row that tracks the file. If the PUT failed, no confirm is sent,
 * no row is created, and no phantom attachment is ever surfaced to the user.
 */
export const confirmAttachmentRequestSchema = z.object({
  storageKey: z.string().min(1, 'storageKey is required'),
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
export type ConfirmAttachmentRequest = z.infer<typeof confirmAttachmentRequestSchema>;

export const attachmentDownloadResponseSchema = z.object({
  url: z.string().url(),
});
export type AttachmentDownloadResponse = z.infer<typeof attachmentDownloadResponseSchema>;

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

/**
 * Inline-view URL response (M6.1 — PHI viewer).
 *
 * Returned by `GET /patients/:id/attachments/:attachmentId/view-url`. The URL
 * is a presigned S3 GET with a hard 60-second TTL and WITHOUT
 * `response-content-disposition: attachment`, so the browser renders inline.
 * `expiresInSeconds` is `z.literal(60)` rather than a generic `number` to make
 * the TTL part of the type contract — a client that destructures
 * `{ url, expiresInSeconds }` will not type-check against a longer-lived URL.
 */
export const attachmentViewUrlResponseSchema = z.object({
  url: z.string().url(),
  expiresInSeconds: z.literal(60),
});
export type AttachmentViewUrlResponse = z.infer<typeof attachmentViewUrlResponseSchema>;
