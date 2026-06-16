import { z } from 'zod';

import { PaginatedResponse, PaginationQuery } from '../common/pagination';

/** Optional free-text field — a blank string is an accepted "not provided" value. */
const optionalText = (max: number) => z.string().trim().max(max).optional();

/** Optional email — accepts a blank string or a valid address. */
const optionalEmail = z
  .string()
  .trim()
  .max(254)
  .refine((value) => value === '' || z.string().email().safeParse(value).success, {
    message: 'Invalid email',
  })
  .optional();

/**
 * Create-patient contract. `phone` is free-form here and normalized to E.164
 * by `packages/utils/phone` inside the API service.
 */
export const createPatientSchema = z.object({
  fullName: z.string().trim().min(1, 'Full name is required').max(120),
  phone: z.string().trim().min(1, 'Phone number is required').max(32),
  email: optionalEmail,
  mainComplaint: optionalText(2000),
  notes: optionalText(5000),
  dateOfBirth: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD format')
    .or(z.literal(''))
    .optional(),
});
export type CreatePatientInput = z.infer<typeof createPatientSchema>;

/** Update-patient contract — every field optional; at least one must be sent. */
export const updatePatientSchema = createPatientSchema
  .partial()
  .refine((value) => Object.keys(value).length > 0, {
    message: 'At least one field must be provided',
  });
export type UpdatePatientInput = z.infer<typeof updatePatientSchema>;

/** Directory query — pagination plus an optional name/phone search term. */
export const patientQuerySchema = PaginationQuery.extend({
  q: z.string().trim().max(120).optional(),
});
export type PatientQuery = z.infer<typeof patientQuerySchema>;

/** Patient as returned by the API (timestamps serialized to ISO strings). */
export const patientResponseSchema = z.object({
  id: z.string(),
  clinicId: z.string(),
  fullName: z.string(),
  phoneE164: z.string(),
  email: z.string().nullable(),
  mainComplaint: z.string().nullable(),
  notes: z.string().nullable(),
  /** ISO date string (YYYY-MM-DD) or null if not recorded. */
  dateOfBirth: z.string().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type PatientResponse = z.infer<typeof patientResponseSchema>;

export const patientListResponseSchema = PaginatedResponse(patientResponseSchema);
export type PatientListResponse = z.infer<typeof patientListResponseSchema>;
