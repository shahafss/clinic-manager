import { z } from 'zod';

import { appointmentStatusSchema } from './appointment';

// ── Agenda item ────────────────────────────────────────────────────────────────
const agendaItemSchema = z.object({
  id: z.string(),
  startsAt: z.string(),
  endsAt: z.string(),
  status: appointmentStatusSchema,
  patient: z.object({
    id: z.string(),
    firstName: z.string(),
    lastName: z.string(),
  }),
  treatmentType: z.object({
    name: z.string(),
    color: z.string(),
  }),
});

// ── Activity items (discriminated union) ──────────────────────────────────────
const patientAddedActivitySchema = z.object({
  type: z.literal('patient_added'),
  id: z.string(),
  patientId: z.string(),
  patientName: z.string(),
  occurredAt: z.string(),
});

const soapNoteCreatedActivitySchema = z.object({
  type: z.literal('soap_note_created'),
  id: z.string(),
  patientId: z.string(),
  patientName: z.string(),
  occurredAt: z.string(),
});

const activityItemSchema = z.discriminatedUnion('type', [
  patientAddedActivitySchema,
  soapNoteCreatedActivitySchema,
]);

// ── Treatment mix (part of metrics) ──────────────────────────────────────────

/** One row of the treatment-type distribution for the current month. */
const treatmentMixItemSchema = z.object({
  name: z.string(),
  /** Hex color from the TreatmentType row (`colorHex`), e.g. `"#A8C0FF"`. */
  color: z.string(),
  count: z.number().int().nonnegative(),
});

// ── Response schemas (M8-owned; referenced by the web client) ─────────────────

/** GET /dashboard/metrics */
export const dashboardMetricsResponseSchema = z.object({
  activePatients: z.number().int().nonnegative(),
  appointmentsThisWeek: z.number().int().nonnegative(),
  appointmentsThisMonth: z.number().int().nonnegative(),
  soapNotesThisMonth: z.number().int().nonnegative(),
  /** Appointment counts per treatment type this month, sorted desc by count. */
  treatmentMix: z.array(treatmentMixItemSchema),
});

/** GET /dashboard/agenda?date=YYYY-MM-DD */
export const dashboardAgendaResponseSchema = z.object({
  date: z.string(),
  items: z.array(agendaItemSchema),
});

/** GET /dashboard/activity?limit=N */
export const dashboardActivityResponseSchema = z.object({
  items: z.array(activityItemSchema),
});

// ── Query schemas (M8 — validated by nestjs-zod createZodDto on the API) ────────

/** GET /dashboard/agenda?date=YYYY-MM-DD */
export const dashboardAgendaQuerySchema = z.object({
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .refine(
      (v) => {
        const [y, m, d] = v.split('-').map(Number) as [number, number, number];
        const dt = new Date(y, m - 1, d);
        return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d;
      },
      { message: 'date must be a valid calendar date (YYYY-MM-DD)' },
    )
    .optional(),
});

/** GET /dashboard/activity?limit=N (default 10, max 25) */
export const dashboardActivityQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(25).default(10),
});

// ── Inferred TypeScript types ─────────────────────────────────────────────────
export type DashboardMetrics = z.infer<typeof dashboardMetricsResponseSchema>;
export type TreatmentMixItem = z.infer<typeof treatmentMixItemSchema>;
export type DashboardAgenda = z.infer<typeof dashboardAgendaResponseSchema>;
export type AgendaItem = z.infer<typeof agendaItemSchema>;
export type DashboardActivity = z.infer<typeof dashboardActivityResponseSchema>;
export type ActivityItem = z.infer<typeof activityItemSchema>;
export type DashboardAgendaQuery = z.infer<typeof dashboardAgendaQuerySchema>;
export type DashboardActivityQuery = z.infer<typeof dashboardActivityQuerySchema>;
