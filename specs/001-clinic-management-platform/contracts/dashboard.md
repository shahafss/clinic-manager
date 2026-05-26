# Contract: DashboardModule (M8 — planned; was M7 before the 2026-05-25 late-afternoon renumbering when i18n / RTL was inserted as M7)

Read-only aggregation endpoints that materialize the clinical control center
at `/dashboard`. The dashboard adds no new entities and no new writes — every
endpoint reads existing clinic-scoped data through the request-scoped
`TenantContext` and the Prisma extension that already auto-filters `Patient`,
`Appointment`, and `SoapNote` by `clinicId`. Surfaces existing requirements
FR-005 (tenant isolation), FR-008 (appointment overview), FR-017 (patient
directory), and FR-020 (SOAP notes); introduces no new functional
requirements.

## Endpoints

### GET /dashboard/metrics

High-level counts across the practitioner's clinic.

- Auth: `JwtAuthGuard`. Tenant: scoped automatically by `TenantContext`.
- Response `200`:

  ```json
  {
    "activePatients": 42,
    "appointmentsThisWeek": 17,
    "appointmentsThisMonth": 68,
    "soapNotesThisMonth": 23
  }
  ```

  All four fields are `number`, integer, non-negative. An empty clinic returns
  `0` for every field — never `null`.

- Semantics:
  - `activePatients` — count of `Patient` rows where `deletedAt IS NULL`.
  - `appointmentsThisWeek` — count of `Appointment` rows whose `startsAt`
    falls within the current week in the clinic's local timezone
    (Monday-start) AND whose `status` is **not** `CANCELLED` or `NO_SHOW`.
  - `appointmentsThisMonth` — same shape using the current calendar month
    in clinic-local time.
  - `soapNotesThisMonth` — count of `SoapNote` rows whose `createdAt` falls
    within the current calendar month in clinic-local time.
- Implementation: four `prisma.<model>.count()` calls fired via
  `Promise.all`. Each is an indexed lookup; no N+1.

### GET /dashboard/agenda

The ordered list of appointments for a given local day (defaults to today).

- Auth: `JwtAuthGuard`. Tenant: scoped automatically.
- Query: `?date=YYYY-MM-DD` (optional). When omitted, defaults to "today" in
  clinic-local timezone. Validated by `dashboardAgendaQuerySchema`
  (`z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional()`).
- Response `200`:

  ```json
  {
    "date": "2026-05-25",
    "items": [
      {
        "id": "appt_123",
        "startsAt": "2026-05-25T08:00:00.000Z",
        "endsAt": "2026-05-25T08:45:00.000Z",
        "status": "CONFIRMED",
        "patient": { "id": "pat_1", "firstName": "Dana", "lastName": "Levi" },
        "treatmentType": { "name": "Initial consult", "color": "#A8C0FF" }
      }
    ]
  }
  ```

- Filtering: items where `startsAt` falls in `[startOfDayInTz, endOfDayInTz)`
  AND `status IN ('SCHEDULED', 'CONFIRMED', 'COMPLETED')`. Cancelled and
  no-show appointments are intentionally excluded from the agenda (they
  appear on the calendar's history view but not on the day's worklist).
- Ordering: `startsAt ASC`.
- Implementation: a single `prisma.appointment.findMany` with selective
  `include` for the patient and treatment-type joins. Prisma issues one
  SQL statement with two `LEFT JOIN`s — no N+1.
- Errors: `400` on a malformed `date` (e.g., `bogus`, `2026-13-40`).

### GET /dashboard/activity

A merged, newest-first feed of recent clinical writes.

- Auth: `JwtAuthGuard`. Tenant: scoped automatically.
- Query: `?limit=N` (optional). Default `10`. Validated by
  `dashboardActivityQuerySchema` (`z.coerce.number().int().min(1).max(25)
.default(10).optional()`).
- Response `200`:

  ```json
  {
    "items": [
      {
        "type": "soap_note_created",
        "id": "soap_a1",
        "occurredAt": "2026-05-25T07:30:00.000Z",
        "patient": { "id": "pat_1", "firstName": "Dana", "lastName": "Levi" }
      },
      {
        "type": "patient_added",
        "id": "pat_7",
        "occurredAt": "2026-05-24T15:10:00.000Z",
        "patient": { "id": "pat_7", "firstName": "Oren", "lastName": "Cohen" }
      }
    ]
  }
  ```

  `items[].type` is a Zod **discriminated union** keyed on `type`:
  `'patient_added' | 'soap_note_created'`. Frontend code MUST switch on
  `type` (no string sniffing).

- Implementation: two parallel `prisma.<model>.findMany` calls (recent
  patients ordered by `createdAt DESC`, take `limit`; recent SOAP notes
  ordered by `createdAt DESC` with patient `select`, take `limit`), then
  merged + sorted + sliced by the pure `mergeActivityFeed` helper in
  `packages/utils/src/dashboard/`. No N+1 (Prisma `include`/`select`
  resolves the SOAP-note's patient in the same query).
- Errors: `400` on `limit > 25`, `limit < 1`, or `limit` non-integer.

## Edge cases covered by E2E

- **Tenant isolation**: seed clinic A with 7 patients / 3 today-appts /
  2 SOAP notes, clinic B with 99 / 99 / 99 — clinic A's three responses
  return ONLY clinic A's counts and items; no clinic B id, name, or count
  appears in any of the three responses.
- **Empty clinic**: a clinic with zero patients / appointments / SOAP notes
  returns `0` on every metric and `[]` on agenda and activity — never
  `null`, never an error.
- **Soft-deleted patient**: a soft-deleted patient is NOT counted in
  `activePatients` and does NOT appear in `/activity`.
- **Excluded statuses**: `CANCELLED` and `NO_SHOW` appointments are excluded
  from `appointmentsThisWeek`, `appointmentsThisMonth`, AND from `/agenda`.
- **Local-day boundary**: an appointment whose UTC `startsAt` is "tomorrow
  UTC" but is "today" in clinic-local time (e.g., late-evening session in
  `Asia/Jerusalem` while the server is UTC) lands on today's `/agenda`.
- **Activity ordering / cap**: when patients and SOAP notes share a
  `createdAt` instant, the merge is stable and deterministic; `limit > 25`
  is rejected; `limit < 1` is rejected.
