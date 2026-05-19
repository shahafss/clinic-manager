# Contract: AppointmentModule (M5 — planned)

Appointment CRUD, recurrence, drag-and-drop rescheduling, and free-form status changes.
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
- Response `200`: the updated `Appointment`. A materialized recurring occurrence is an
  independent row — editing it does not affect its rule or sibling occurrences.
- Errors: `409` double-booking on the new slot.

### POST /appointments/:id/status

Set the appointment status.

- Request: `{ status }` — one of the `AppointmentStatus` values.
- Response `200`: updated `Appointment`.

### DELETE /appointments/:id

Soft-delete an appointment (stamps `deletedAt`); it is then excluded from all
tenant reads.

- Response `200`: the soft-deleted `Appointment`.
- Errors: `404` cross-tenant/absent/already-deleted.

## Status

`AppointmentStatus` is one of `SCHEDULED`, `CONFIRMED`, `COMPLETED`, `CANCELLED`,
`NO_SHOW`. There is no state machine — any status may be set at any time, giving
practitioners full flexibility.

## Edge cases covered by E2E

- Tenant isolation: clinic A cannot read or modify clinic B's appointments.
- Double-booking rejection on create and on reschedule.
- Recurrence creation returns the rule plus the first N materialized occurrences.
- Any status transition is permitted (no state machine).
- A soft-deleted appointment is excluded from subsequent reads.
