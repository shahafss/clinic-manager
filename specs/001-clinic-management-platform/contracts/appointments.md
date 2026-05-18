# Contract: AppointmentModule (M5 — planned)

Appointment CRUD, recurrence, drag-and-drop rescheduling, and the status state machine.
All endpoints authenticated and clinic-scoped. Covers FR-008–FR-013, FR-016.

## Endpoints

### GET /appointments

List appointments in a time window for the calendar.

- Query: `from`, `to` (ISO timestamps); optional `patientId` (drives patient history).
- Response `200`: `Appointment[]` including patient, treatment type, status, reminder
  state, and color.

### GET /appointments/:id

Fetch one appointment (quick-view modal). Response `200`; `404` cross-tenant/absent.

### POST /appointments

Create a one-off or recurring appointment.

- Request: `{ patientId, treatmentTypeId, startsAt, durationMin?, notes?, recurrence? }`.
  `durationMin` defaults from the treatment type. `recurrence` is an optional RFC-5545
  RRULE descriptor.
- Response `201`: for a one-off, the created `Appointment`; for a recurring series, the
  `RecurrenceRule` plus the first materialized occurrences.
- Errors: `400` invalid payload; `404` unknown patient/treatment type; `409` the slot
  overlaps an existing appointment for the same practitioner (double-booking).

### PATCH /appointments/:id

Update an appointment — used by drag-and-drop reschedule and resize.

- Request: any of `{ startsAt, durationMin, treatmentTypeId, notes, status }`.
- Query: `scope` = `occurrence` (default) or `series` for recurring appointments.
- Response `200`: updated `Appointment`(s).
- Errors: `409` double-booking on the new slot, or an illegal status transition.

### POST /appointments/:id/status

Apply a status transition explicitly.

- Request: `{ status }` — one of the `AppointmentStatus` values.
- Response `200`: updated `Appointment`.
- Errors: `409` if the transition is illegal per the status reducer.

### DELETE /appointments/:id

Cancel an appointment (status → `CANCELLED`).

- Query: `scope` = `occurrence` (default) or `series`.
- Response `200`.

## Status transitions

`SCHEDULED → CONFIRMED → COMPLETED`, with `CANCELLED` and `NO_SHOW` as terminal
alternatives. Enforced by the pure reducer in
`packages/utils/appointment/statusTransitions.ts`; illegal transitions return `409`.

## Edge cases covered by E2E

- Tenant isolation: clinic A cannot read or modify clinic B's appointments.
- Double-booking rejection on create and on reschedule.
- Recurrence creation returns the rule plus the first N materialized occurrences.
- Rescheduling a single occurrence vs the whole series (`scope`).
- Illegal status transitions return `409`.
