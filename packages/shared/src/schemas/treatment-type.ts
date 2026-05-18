import { z } from 'zod';

const colorHexRegex = /^#[0-9A-Fa-f]{6}$/;

export const createTreatmentTypeSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  defaultDurationMin: z.number().int().positive('Duration must be a positive integer'),
  colorHex: z
    .string()
    .regex(colorHexRegex, 'colorHex must be a valid 6-digit hex color (e.g. #3B82F6)'),
  defaultPriceCents: z
    .number()
    .int()
    .nonnegative('Price must be zero or positive')
    .nullable()
    .optional(),
});

export const updateTreatmentTypeSchema = z.object({
  name: z.string().min(1).optional(),
  defaultDurationMin: z.number().int().positive().optional(),
  colorHex: z.string().regex(colorHexRegex).optional(),
  defaultPriceCents: z.number().int().nonnegative().nullable().optional(),
  isActive: z.boolean().optional(),
});

export const treatmentTypeQuerySchema = z.object({
  includeInactive: z
    .union([z.boolean(), z.string().transform((v) => v === 'true')])
    .optional()
    .default(false),
});

export const treatmentTypeResponseSchema = z.object({
  id: z.string(),
  clinicId: z.string(),
  name: z.string(),
  defaultDurationMin: z.number().int(),
  colorHex: z.string(),
  defaultPriceCents: z.number().int().nullable(),
  isActive: z.boolean(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export type CreateTreatmentTypeInput = z.infer<typeof createTreatmentTypeSchema>;
export type UpdateTreatmentTypeInput = z.infer<typeof updateTreatmentTypeSchema>;
export type TreatmentTypeQuery = z.infer<typeof treatmentTypeQuerySchema>;
export type TreatmentTypeResponse = z.infer<typeof treatmentTypeResponseSchema>;
