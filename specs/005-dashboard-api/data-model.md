# Data Model — Dashboard API (M8 backend)

**No new entities, tables, columns, or migrations.** The dashboard is a
read-only projection over existing models. This file documents _which_ fields
each endpoint reads, _how_ each is tenant-scoped, and the response shapes
(owned by `packages/shared/src/schemas/dashboard.ts`).

## Source entities (read-only)

### Patient (`packages/db/prisma/schema.prisma`)

- Fields read: `id`, `fullName`, `createdAt`, `deletedAt` (and `clinicId` for scoping).
- **Tenant scope**: auto — `Patient` ∈ `TENANT_MODELS`; reads inject
  `clinicId` and `deletedAt: null` via the extension.
- Used by: `activePatients` (count), `/activity` (recent `patient_added`).
- Note: model has **`fullName` only** — no `firstName`/`lastName` columns
  (see Research D2).

### Appointment

- Fields read: `id`, `startsAt`, `endsAt`, `status`, `patientId`,
  `treatmentTypeId` (+ `clinicId` for scoping); plus relations
  `patient { id, fullName }` and `treatmentType { name, color }` for the agenda.
- **Tenant scope**: auto — `Appointment` ∈ `TENANT_MODELS` (+ `deletedAt: null`).
- `status` ∈ `SCHEDULED | CONFIRMED | COMPLETED | CANCELLED | NO_SHOW`
  (`appointmentStatusSchema`).
- Used by: `appointmentsThisWeek` / `appointmentsThisMonth` (counts, exclude
  `CANCELLED`/`NO_SHOW`), `/agenda` (findMany, statuses
  `SCHEDULED|CONFIRMED|COMPLETED`, `startsAt ASC`).

### SoapNote ⚠️

- Fields read: `id`, `createdAt`, `patientId`, relation `patient { id, fullName, clinicId, deletedAt }`.
- **Tenant scope**: **MANUAL** — `SoapNote` ∉ `TENANT_MODELS` and has **no
  `clinicId` column**. Every read MUST filter
  `where: { patient: { clinicId: <tenant>, deletedAt: null } }` (Research D4).
- Used by: `soapNotesThisMonth` (count by `createdAt` in current month),
  `/activity` (recent `soap_note_created`).

### TreatmentType

- Fields read (via agenda `include`): `name`, `color`.
- **Tenant scope**: auto — ∈ `TENANT_MODELS`.

### Clinic

- Field read: `timezone` (default `Asia/Jerusalem`). Fetched once per request
  by `id = tenant.clinicId` to feed `dateRanges` (D6). Not a `TENANT_MODEL`
  (it _is_ the tenant); queried by primary key — safe.

## Response shapes (committed in `packages/shared/src/schemas/dashboard.ts`)

```ts
// GET /dashboard/metrics
DashboardMetrics = {
  activePatients: number;        // int ≥ 0
  appointmentsThisWeek: number;  // int ≥ 0
  appointmentsThisMonth: number; // int ≥ 0
  soapNotesThisMonth: number;    // int ≥ 0
}

// GET /dashboard/agenda?date=YYYY-MM-DD
DashboardAgenda = {
  date: string;                  // resolved local day, "YYYY-MM-DD"
  items: Array<{
    id: string;
    startsAt: string;            // ISO
    endsAt: string;              // ISO
    status: AppointmentStatus;
    patient: { id: string; firstName: string; lastName: string };  // ← from fullName via splitFullName (D2)
    treatmentType: { name: string; color: string };
  }>;
}

// GET /dashboard/activity?limit=N  (default 10, max 25)
DashboardActivity = {
  items: Array<                  // discriminated union on `type`
    | { type: 'patient_added';      id: string; patientId: string; patientName: string; occurredAt: string }
    | { type: 'soap_note_created';  id: string; patientId: string; patientName: string; occurredAt: string }
  >;
}
```

### New query schemas to add (D3)

```ts
dashboardAgendaQuerySchema = z.object({
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
});
dashboardActivityQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(25).default(10),
});
```

## Field-mapping notes

- **Agenda `patient`**: `splitFullName(row.patient.fullName)` → `{ firstName, lastName }`; `id` = `row.patient.id`.
- **Activity `patientName`**: the patient's `fullName` directly (no split).
  - `patient_added`: `id` = `patientId` = patient row id; `occurredAt` = `patient.createdAt`.
  - `soap_note_created`: `id` = soap note id; `patientId`/`patientName` from the joined patient; `occurredAt` = `soapNote.createdAt`.
- **Empty clinic**: counts return `0`, lists return `[]` — never `null`.

## State & invariants

- Read-only: no writes, no transitions, no cron.
- Idempotent: identical inputs (same clinic, same `date`/`limit`, same clock
  window) yield identical responses.
- Isolation invariant (E2E-enforced): no field in any of the three responses
  may contain another clinic's id, name, or count.
