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

// ── Response schemas (M8-owned; referenced by the web client) ─────────────────

/** GET /dashboard/metrics */
export const dashboardMetricsResponseSchema = z.object({
  activePatients: z.number().int().nonnegative(),
  appointmentsThisWeek: z.number().int().nonnegative(),
  appointmentsThisMonth: z.number().int().nonnegative(),
  soapNotesThisMonth: z.number().int().nonnegative(),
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

// ── Inferred TypeScript types ─────────────────────────────────────────────────
export type DashboardMetrics = z.infer<typeof dashboardMetricsResponseSchema>;
export type DashboardAgenda = z.infer<typeof dashboardAgendaResponseSchema>;
export type AgendaItem = z.infer<typeof agendaItemSchema>;
export type DashboardActivity = z.infer<typeof dashboardActivityResponseSchema>;
export type ActivityItem = z.infer<typeof activityItemSchema>;
