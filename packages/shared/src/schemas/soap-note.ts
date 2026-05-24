import { z } from 'zod';

export const soapNoteSectionsSchema = z.object({
  subjective: z.string().trim().min(1, 'Subjective is required'),
  objective: z.string().trim().min(1, 'Objective is required'),
  assessment: z.string().trim().min(1, 'Assessment is required'),
  plan: z.string().trim().min(1, 'Plan is required'),
});
export type SoapNoteSections = z.infer<typeof soapNoteSectionsSchema>;

export const createSoapNoteSchema = soapNoteSectionsSchema.extend({
  appointmentId: z.string().cuid().optional(),
});
export type CreateSoapNoteInput = z.infer<typeof createSoapNoteSchema>;

export const updateSoapNoteSchema = soapNoteSectionsSchema.partial();
export type UpdateSoapNoteInput = z.infer<typeof updateSoapNoteSchema>;

export const soapNoteResponseSchema = z.object({
  id: z.string().cuid(),
  patientId: z.string().cuid(),
  appointmentId: z.string().cuid().nullable(),
  authorId: z.string().cuid(),
  subjective: z.string(),
  objective: z.string(),
  assessment: z.string(),
  plan: z.string(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});
export type SoapNoteResponse = z.infer<typeof soapNoteResponseSchema>;
