import { z } from 'zod';

export const appointmentStatusSchema = z.enum([
  'SCHEDULED',
  'CONFIRMED',
  'COMPLETED',
  'CANCELLED',
  'NO_SHOW',
]);

export const createAppointmentSchema = z
  .object({
    patientId: z.string().min(1, 'patientId is required'),
    treatmentTypeId: z.string().min(1, 'treatmentTypeId is required'),
    startsAt: z.string().datetime('startsAt must be a valid ISO datetime'),
    durationMin: z.number().int().positive('durationMin must be a positive integer').optional(),
    notes: z.string().optional(),
    recurrence: z.string().min(4).optional(),
  })
  .strict();

export const updateAppointmentSchema = z
  .object({
    patientId: z.string().min(1).optional(),
    startsAt: z.string().datetime().optional(),
    durationMin: z.number().int().positive().optional(),
    treatmentTypeId: z.string().optional(),
    notes: z.string().nullable().optional(),
    status: appointmentStatusSchema.optional(),
  })
  .refine(
    (data) => {
      if (data.durationMin !== undefined && data.durationMin <= 0) return false;
      return true;
    },
    { message: 'durationMin must be positive', path: ['durationMin'] },
  );

export const appointmentStatusUpdateSchema = z.object({
  status: appointmentStatusSchema,
});

export const appointmentQuerySchema = z.object({
  from: z.string().datetime('from must be a valid ISO datetime'),
  to: z.string().datetime('to must be a valid ISO datetime'),
  patientId: z.string().optional(),
  scope: z.enum(['occurrence', 'series']).optional().default('occurrence'),
});

export const appointmentResponseSchema = z.object({
  id: z.string(),
  clinicId: z.string(),
  practitionerId: z.string(),
  patientId: z.string(),
  treatmentTypeId: z.string(),
  startsAt: z.string(),
  endsAt: z.string(),
  status: appointmentStatusSchema,
  notes: z.string().nullable(),
  recurrenceRuleId: z.string().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
  /** Populated when the appointment is fetched as part of a list (via Prisma include). */
  patientName: z.string().optional(),
});

export const recurrenceRuleResponseSchema = z.object({
  id: z.string(),
  clinicId: z.string(),
  rrule: z.string(),
  startsAt: z.string(),
  endsAt: z.string().nullable(),
});

export const recurringAppointmentResponseSchema = z.object({
  rule: recurrenceRuleResponseSchema,
  occurrences: z.array(appointmentResponseSchema),
});

export type AppointmentStatus = z.infer<typeof appointmentStatusSchema>;
export type CreateAppointmentInput = z.infer<typeof createAppointmentSchema>;
export type UpdateAppointmentInput = z.infer<typeof updateAppointmentSchema>;
export type AppointmentStatusUpdateInput = z.infer<typeof appointmentStatusUpdateSchema>;
export type AppointmentQuery = z.infer<typeof appointmentQuerySchema>;
export type AppointmentResponse = z.infer<typeof appointmentResponseSchema>;
export type RecurrenceRuleResponse = z.infer<typeof recurrenceRuleResponseSchema>;
export type RecurringAppointmentResponse = z.infer<typeof recurringAppointmentResponseSchema>;
