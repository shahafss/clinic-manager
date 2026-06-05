# Research — Dashboard API (M8 backend)

Phase 0 decisions. Each resolves a question the Master Plan's M8 addendum left
implicit or — in two cases (D2, D4) — stated inaccurately versus the actual
code. Format: **Decision / Rationale / Alternatives rejected**.

---

## D1 — The committed `packages/shared/src/schemas/dashboard.ts` is the authoritative contract

- **Decision**: The API conforms to the already-committed Zod schemas in
  `packages/shared/src/schemas/dashboard.ts` and the already-built frontend in
  `apps/web/src/features/dashboard/`. Where the older prose contract
  `specs/001-clinic-management-platform/contracts/dashboard.md` disagrees with
  the committed schema, **the schema wins**.
- **Rationale**: CLAUDE.md §2 designates `packages/shared` Zod schemas + their
  inferred types as the single source of truth, and the frontend hooks already
  import `schemas.DashboardMetrics`, `schemas.DashboardAgenda`,
  `schemas.DashboardActivity`. Re-shaping responses would break shipped UI.
- **Concrete conflict resolved**: the prose contract shows `/activity` items
  with a nested `patient: { id, firstName, lastName }`; the committed schema
  (and the frontend) use **flat** `patientId` + `patientName` + `occurredAt`.
  → API emits the flat shape.
- **Alternatives rejected**: regenerating the schema from the prose contract
  (breaks the built frontend, violates "schema is source of truth").

## D2 — Agenda patient first/last name is derived from `Patient.fullName` (DB has no first/last columns)

- **Decision**: Add a pure helper `packages/utils/src/dashboard/splitFullName.ts`
  → `{ firstName, lastName }`, and have `getAgenda` map each row's
  `patient.fullName` through it to satisfy the committed
  `agendaItemSchema.patient = { id, firstName, lastName }`.
- **Rationale**: The committed agenda schema **and** the built
  `AgendaTile.tsx` (`${item.patient.firstName} ${item.patient.lastName}`,
  `initials(firstName, lastName)`) require first/last, but the Prisma `Patient`
  model has a single `fullName` column (no `firstName`/`lastName`). The Master
  Plan/contract's `firstName`/`lastName` wording predates that model reality.
  Splitting in a tested pure util keeps the controller/service free of string
  logic (Constitution II).
- **Split rule**: first whitespace-delimited token → `firstName`; the remainder
  → `lastName`; a single-token name → `{ firstName: token, lastName: '' }`;
  collapse repeated whitespace; trim. Locale-agnostic (works for he/en).
- **Alternatives rejected**: (a) changing the shared schema to `{ id, fullName }`
  — breaks built `AgendaTile.tsx`; (b) adding `firstName`/`lastName` columns +
  a migration + backfill — out of M8 scope ("no new DB tables/models"); (c)
  inline split in the service — violates Separation of Concerns.

## D3 — The two query schemas are missing from shared and must be added

- **Decision**: Add to `packages/shared/src/schemas/dashboard.ts` (and export
  from `index.ts`):
  - `dashboardAgendaQuerySchema = z.object({ date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional() })`
  - `dashboardActivityQuerySchema = z.object({ limit: z.coerce.number().int().min(1).max(25).default(10) })`
    Bind both through `createZodDto` for the controller.
- **Rationale**: The contract references `dashboardAgendaQuerySchema` /
  `dashboardActivityQuerySchema`, but only the three _response_ schemas exist
  today. DTO validation (Constitution V's "DTO Validation" E2E assertion)
  requires real query schemas. `z.coerce.number()` handles the string→number
  coercion of query params; `.max(25)`/`.min(1)` give the 400-on-bad-limit
  behaviour for free via the global Zod pipe.
- **Alternatives rejected**: hand-rolled query parsing in the controller
  (no validation, violates "Zod for DTOs"); `parseInt` in the service
  (untyped, untestable, SoC violation).

## D4 — `SoapNote` is NOT tenant-scoped by the Prisma extension; scope it through `patient`

- **Decision**: Every SOAP-note read in `DashboardService`
  (`soapNotesThisMonth` count + the activity feed `findMany`) MUST be scoped
  explicitly: `where: { patient: { clinicId: this.tenant.clinicId, deletedAt: null }, createdAt: { gte, lt } }`.
- **Rationale**: `apps/api/src/common/tenant/tenant-prisma.ts` only auto-scopes
  the models in `TENANT_MODELS` = `{Patient, Attachment, TreatmentType,
Appointment, RecurrenceRule, AuditLog}` — **`SoapNote` is absent**, and the
  `SoapNote` model has **no `clinicId` column** (it relates to a clinic only
  through `patient`). The Master Plan's claim that the extension "already covers
  `SoapNote`" is inaccurate. A naive `db.soapNote.count()` would count **every
  clinic's** notes → a tenant leak. The existing `SoapNoteService` already
  establishes the correct pattern (isolation via nested `patient` filter); this
  module follows it. Filtering `patient: { deletedAt: null }` also satisfies the
  "soft-deleted patient's notes excluded from /activity" edge case for free.
- **Alternatives rejected**: (a) adding `SoapNote` to `TENANT_MODELS` — it has
  no `clinicId` to inject, so the extension can't scope it; would require a
  schema migration (out of scope) and risks all other SOAP queries; (b)
  trusting the extension as the Master Plan assumed — silent cross-tenant leak.

## D5 — Status & soft-delete filters

- **Decision**:
  - `activePatients` = `patient.count()` — auto-excludes `deletedAt` via the
    extension; no explicit status.
  - `appointmentsThisWeek` / `appointmentsThisMonth` =
    `appointment.count({ where: { startsAt: {gte,lt}, status: { notIn: ['CANCELLED','NO_SHOW'] } } })`
    — `deletedAt` auto-excluded by the extension.
  - `/agenda` = `status: { in: ['SCHEDULED','CONFIRMED','COMPLETED'] }`.
- **Rationale**: Matches the contract semantics — counts reflect real workload;
  the agenda is a worklist, so cancelled/no-show rows are intentionally hidden.
  `appointmentStatusSchema` (`packages/shared/src/schemas/appointment.ts`)
  enumerates exactly these five values.
- **Alternatives rejected**: counting all statuses (inflates workload numbers);
  a hard-coded string array in the service (use the shared enum values).

## D6 — Clinic-timezone date ranges (Monday-start), computed in `packages/utils`

- **Decision**: New `packages/utils/src/dashboard/dateRanges.ts` exporting
  `dayRangeUtc(date, tz)`, `weekRangeUtc(now, tz)`, `monthRangeUtc(now, tz)`,
  each returning `{ gte: Date, lt: Date }` UTC half-open bounds. Built on the
  existing `zonedToUtc` / `utcToZoned` in
  `packages/utils/src/date/timezone.ts` (which wrap `date-fns-tz`, shipped in
  M5). Week boundary = **Monday 00:00** clinic-local. The service reads the
  tenant's `Clinic.timezone` (default `Asia/Jerusalem`) and passes it in.
- **Rationale**: Constitution II forbids date math in services; half-open
  `[gte, lt)` bounds avoid double-counting the boundary instant; `date-fns-tz`
  correctly handles DST gaps/overlaps (tested edges). No `node:*` imports →
  client-bundle-safe (build gate).
- **Alternatives rejected**: `new Date()` arithmetic in the service (DST bugs,
  SoC violation); Luxon/dayjs (new dependency — forbidden by M8 scope).

## D7 — Activity feed merge is a pure, generic-typed helper

- **Decision**: `mergeActivityFeed(patientItems, soapItems, limit)` in
  `packages/utils/src/dashboard/mergeActivityFeed.ts`: concatenate, sort by
  `occurredAt` **descending**, **stable** tie-break (preserve input order on
  equal instants), then `slice(0, limit)`. Returns `schemas.ActivityItem[]`.
- **Rationale**: The service does the two `findMany` calls (I/O); the merge is
  pure and exhaustively unit-testable (empty, single-source-dominant,
  interleave, exact ties, `limit` truncation, `limit > total`). Keeps the
  service thin (Constitution II/III).
- **Alternatives rejected**: SQL `UNION ALL` across two tables with different
  shapes (loses the discriminated-union typing, harder to test, couples to DB);
  merging inline in the service (untestable, SoC violation).

## D8 — No new providers; reuse the global guard and the app-wide tenant client

- **Decision**: `DashboardModule` declares only its controller + service.
  Auth comes from the global `JwtAuthGuard` (`APP_GUARD`); the tenant Prisma
  client comes from the already-app-wide `TENANT_PRISMA` provider; tenant id
  from the singleton `TenantContext` (AsyncLocalStorage). Register
  `DashboardModule` in `app.module.ts`.
- **Rationale**: Mirrors `AppointmentModule` / `SoapNoteModule` exactly — no
  re-declaration of cross-cutting providers (Constitution III: no unnecessary
  abstractions). The controller needs no `@UseGuards` because protection is
  global and these routes are not `@Public()`.
- **Alternatives rejected**: a feature-local Prisma/guard provider (duplication,
  drift risk).

---

## Open questions

None. All NEEDS CLARIFICATION resolved. The two corrections (D2 name split, D4
SoapNote scoping) are design decisions within M8 scope and require **no** schema
migration and **no** new dependency.
