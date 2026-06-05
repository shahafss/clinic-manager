# Contract: DashboardModule API (M8 backend, reconciled)

API-side endpoint contract for `apps/api/src/dashboard/`. This **reconciles**
the older `specs/001-clinic-management-platform/contracts/dashboard.md` with the
committed shared schema and the shipped frontend (Research D1–D4). Where they
differed, this contract is authoritative for the backend.

All three endpoints: protected by the global `JwtAuthGuard` (401 without a valid
access token); `clinicId` resolved from `TenantContext`; every read clinic-scoped
(`Patient`/`Appointment` auto, `SoapNote` via `patient` relation — D4).

Guarantees are labelled **G1–G12** for traceability from `tasks.md` and the
E2E suite.

---

## GET /dashboard/metrics

High-level counts for the caller's clinic.

- **Auth**: required (401 otherwise) — **G1**.
- **Query**: none.
- **200**:
  ```json
  {
    "activePatients": 42,
    "appointmentsThisWeek": 17,
    "appointmentsThisMonth": 68,
    "soapNotesThisMonth": 23
  }
  ```
- **Semantics**:
  - `activePatients` = `patient.count()` (auto-excludes `deletedAt`) — **G2**.
  - `appointmentsThisWeek` = appointments with `startsAt` in the current
    **clinic-local Monday-start week**, `status ∉ {CANCELLED, NO_SHOW}` — **G3**.
  - `appointmentsThisMonth` = same, current **clinic-local calendar month** — **G4**.
  - `soapNotesThisMonth` = SOAP notes with `createdAt` in the current
    clinic-local month, scoped via `patient.clinicId` (D4) — **G5**.
- **Empty clinic** → all `0`, never `null` — **G6**.
- **Impl**: 4 × `count()` via `Promise.all`.

## GET /dashboard/agenda

Ordered worklist of appointments for one local day.

- **Auth**: required — **G1**.
- **Query**: `?date=YYYY-MM-DD` (optional; `dashboardAgendaQuerySchema`).
  Omitted → today in clinic-local tz. Malformed (`bogus`, `2026-13-40`,
  non-`YYYY-MM-DD`) → **400** — **G7**.
- **200**:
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
- **Filtering**: `startsAt ∈ [startOfDayUtc, endOfDayUtc)` (bounds from
  `dayRangeUtc(date, clinicTz)`), `status ∈ {SCHEDULED, CONFIRMED, COMPLETED}`
  (cancelled/no-show excluded) — **G8**. `patient.firstName/lastName` derived
  from `Patient.fullName` via `splitFullName` (D2) — **G9**.
- **Ordering**: `startsAt ASC`.
- **Local-day boundary**: a session whose UTC `startsAt` is "tomorrow UTC" but
  "today" in `Asia/Jerusalem` appears on today's agenda — **G10**.
- **Impl**: one `appointment.findMany` with selective `include`
  (`patient { id, fullName }`, `treatmentType { name, color }`) — single SQL,
  no N+1.

## GET /dashboard/activity

Newest-first merged feed of recent clinical writes.

- **Auth**: required — **G1**.
- **Query**: `?limit=N` (optional; `dashboardActivityQuerySchema`,
  default 10, int, `1..25`). `limit > 25`, `limit < 1`, or non-integer → **400** — **G11**.
- **200**:
  ```json
  {
    "items": [
      {
        "type": "soap_note_created",
        "id": "soap_a1",
        "patientId": "pat_1",
        "patientName": "Dana Levi",
        "occurredAt": "2026-05-25T07:30:00.000Z"
      },
      {
        "type": "patient_added",
        "id": "pat_7",
        "patientId": "pat_7",
        "patientName": "Oren Cohen",
        "occurredAt": "2026-05-24T15:10:00.000Z"
      }
    ]
  }
  ```
  `items[].type` is a Zod **discriminated union** — consumers switch on `type`.
  (Flat `patientId`/`patientName` per the committed schema — D1.)
- **Impl**: two **parallel** `findMany` — recent patients (`orderBy createdAt
desc`, `take limit`) and recent SOAP notes (`orderBy createdAt desc`,
  `take limit`, `include patient { id, fullName }`, scoped via
  `patient.clinicId` + `deletedAt: null` — D4). Merged + sorted desc + sliced to
  `limit` by the pure `mergeActivityFeed` helper; ties are stable — **G12**.
- **Soft-deleted patients** are absent from the feed (their notes excluded by
  the `patient.deletedAt: null` filter) — **G12**.

---

## Cross-cutting E2E guarantees

- **Tenant isolation (G-ISO)**: seed clinic A (7 patients / 3 today-appts / 2
  SOAP) and clinic B (99 / 99 / 99). A's three responses contain **only** A's
  counts/items — no B id, name, or count appears anywhere.
- **DTO validation (G7, G11)**: malformed `date` and out-of-range `limit` → 400.
- **Auth (G1)**: each endpoint returns 401 without a valid token.
- **Happy path**: each endpoint returns its 200 shape for a seeded clinic.
