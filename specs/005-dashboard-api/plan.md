# Implementation Plan: Dashboard API (Milestone 8 — Backend)

**Branch**: `dev` (maintainer manages Git manually) | **Date**: 2026-06-05 | **Spec**: M8 addendum in [specs/001-clinic-management-platform/plan.md](../001-clinic-management-platform/plan.md) (lines 919–1124)

**Input**: M8 "Clinic Dashboard" addendum of the Master Plan + the committed contract [specs/001-clinic-management-platform/contracts/dashboard.md](../001-clinic-management-platform/contracts/dashboard.md), reconciled against the already-shipped frontend (`apps/web/src/features/dashboard/`) and shared schema (`packages/shared/src/schemas/dashboard.ts`).

> **Scope of this feature directory**: the **backend only**. The frontend
> dashboard UI (Feature 003 "Heartwood Bento") is already built and consumes
> `packages/shared` types + three React Query hooks. This plan delivers the
> NestJS `DashboardModule` + the two pure `packages/utils` helpers + the two
> missing shared query schemas that those hooks call. It does **not** touch the
> Master Plan and does **not** re-plan the UI.

## Summary

Build three **read-only, tenant-scoped** aggregation endpoints that back the
already-built `/dashboard` landing page:

| Endpoint                         | Returns                                                                               | Query shape (Prisma)                                |
| -------------------------------- | ------------------------------------------------------------------------------------- | --------------------------------------------------- |
| `GET /dashboard/metrics`         | `{ activePatients, appointmentsThisWeek, appointmentsThisMonth, soapNotesThisMonth }` | 4 × `count()` via `Promise.all`                     |
| `GET /dashboard/agenda?date=`    | `{ date, items[] }` (a day's appointments + patient + treatment type)                 | 1 × `appointment.findMany` with selective `include` |
| `GET /dashboard/activity?limit=` | `{ items[] }` (newest-first union of new patients + new SOAP notes)                   | 2 × parallel `findMany`, merged by a pure helper    |

No new DB tables, no new Prisma models, no new npm dependencies. All date math
lives in `packages/utils/src/dashboard/dateRanges.ts`; the feed merge lives in
`packages/utils/src/dashboard/mergeActivityFeed.ts`. The controller does
routing + DTO binding only; `DashboardService` orchestrates Prisma + the pure
helpers; every read is clinic-scoped.

## Technical Context

**Language/Version**: TypeScript 5, `strict: true` (no `any`, avoid `as`).

**Primary Dependencies**: NestJS 10 (Express adapter), Prisma 5 (`@clinic/db`), Zod via `nestjs-zod` (`createZodDto`), `@clinic/shared` (Zod schemas + inferred types), `@clinic/utils` (pure helpers, `date-fns-tz` already shipped in M5).

**Storage**: PostgreSQL 16 via the **request-scoped tenant Prisma client** (`TENANT_PRISMA` token → `TenantPrismaClient`), which auto-injects `clinicId` and excludes `deletedAt` rows for `Patient` and `Appointment`.

**Testing**: Jest unit (`packages/utils`), Supertest E2E (`apps/api/test/e2e/dashboard/`), Cypress E2E already owned by Feature 003 — this plan adds the API + util layers only.

**Target Platform**: Node.js service (`apps/api`) deployed to Railway behind the `apps/web` same-origin proxy.

**Project Type**: Web service (NestJS module inside the existing pnpm/Turborepo monorepo).

**Performance Goals**: Each endpoint is a small fixed number of indexed queries — metrics = 4 counts in parallel, agenda = 1 join, activity = 2 parallel reads. No N+1, no per-row lookups, p95 < 150 ms on a typical clinic.

**Constraints**: Strict multi-tenant isolation (no cross-clinic leak in any field); pure logic must live in `packages/utils` (no `node:*` imports so the helpers stay client-bundle-safe and pass the `pnpm turbo run build` gate); Zod-validated DTOs; one component/class concern per file.

**Scale/Scope**: One NestJS module (controller + service + 2 DTOs), 2 pure utils + their Jest tests, 2 new shared query schemas, 1 Supertest E2E suite. Single-practitioner-per-clinic data volumes.

## Constitution Check

_GATE: Must pass before Phase 0 research. Re-checked after Phase 1 design._

Constitution v1.2.0 — evaluated against this backend slice (mirrors the Master Plan's M8 self-assessment, with the two corrections found during code review folded in):

| Principle                                   | Status  | Notes for this feature                                                                                                                                                                                       |
| ------------------------------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| I. Direct, Complete Code Output             | ✅ PASS | Process principle; tasks output complete files.                                                                                                                                                              |
| II. Separation of Concerns (NON-NEGOTIABLE) | ✅ PASS | All date-range math → `packages/utils/src/dashboard/dateRanges.ts`; feed merge → `mergeActivityFeed.ts`; full-name → first/last split → `packages/utils` helper. Controller = routing + DTO binding only.    |
| III. SOLID & Simplicity                     | ✅ PASS | Three narrow service methods (`getMetrics`, `getAgenda`, `getActivity`). No generic `aggregate(kind)` god-method, no new providers/adapters, no combined endpoint.                                           |
| IV. Type Safety (NON-NEGOTIABLE)            | ✅ PASS | Responses typed by `z.infer` from the committed `dashboard*ResponseSchema`; query DTOs via `createZodDto`; activity item is a Zod discriminated union (switch on `type`, no string sniffing); no `any`/`as`. |
| V. Test-Backed Delivery (NON-NEGOTIABLE)    | ✅ PASS | Jest unit on both pure helpers (+ the name-split helper); Supertest `dashboard.e2e-spec.ts` proving Auth, Tenant Isolation, DTO Validation, Happy Path across all three endpoints + the M8 edge cases.       |
| VI. Multi-Tenant Isolation                  | ⚠️→✅   | `Patient`/`Appointment` auto-scope via the extension. **`SoapNote` is NOT a tenant model and has no `clinicId`** (see Research D4) — its queries MUST scope through `patient` relation. Folded into design.  |
| VII. Component & Styling Discipline         | ✅ PASS | Backend feature; no React/CSS. Pure helpers are `node:*`-free so the client bundle stays clean (build gate).                                                                                                 |
| Technology Stack & Project Structure        | ✅ PASS | No new dependencies. `DashboardModule` slots into `apps/api/src/dashboard/` alongside the existing feature modules; registered in `app.module.ts`.                                                           |
| Development Workflow & Build Commands       | ✅ PASS | Definition of Done = `typecheck` → tests → `pnpm turbo run build`, run in order.                                                                                                                             |

**Result**: No unjustified violations. The single ⚠️ (SoapNote isolation) is a
**design correction**, not a deviation — it is resolved in this plan, not
waived. Complexity Tracking remains empty.

## Project Structure

### Documentation (this feature)

```text
specs/005-dashboard-api/
├── plan.md              # This file
├── research.md          # Phase 0 — decisions D1–D8 (incl. the two code-review corrections)
├── data-model.md        # Phase 1 — read shapes, no new tables; SoapNote scoping
├── contracts/
│   └── dashboard-api.contract.md   # Phase 1 — reconciled endpoint contract (API-side)
├── quickstart.md        # Phase 1 — local verification + DoD gates
└── tasks.md             # Phase 2 — /speckit-tasks output
```

### Source Code (repository root)

```text
packages/shared/src/schemas/
└── dashboard.ts                 # EXTEND: add dashboardAgendaQuerySchema + dashboardActivityQuerySchema (+ inferred types); export from index.ts

packages/utils/src/dashboard/
├── dateRanges.ts                # NEW: dayRangeUtc / weekRangeUtc / monthRangeUtc (clinic-tz, Monday-start) → { gte, lt } UTC bounds
├── dateRanges.test.ts           # NEW: Jest (week boundary, DST ±, month rollover, Asia/Jerusalem)
├── mergeActivityFeed.ts         # NEW: merge two typed arrays by occurredAt DESC, stable tie-break, slice(limit)
├── mergeActivityFeed.test.ts    # NEW: Jest (empty, single-source, interleave, ties, limit truncation/over-limit)
├── splitFullName.ts             # NEW: fullName → { firstName, lastName } (agenda item needs first/last; DB stores fullName)
├── splitFullName.test.ts        # NEW: Jest (single token, multi token, extra whitespace, empty)
└── index.ts                     # EXTEND: re-export the three new helpers

apps/api/src/dashboard/          # NEW DashboardModule
├── dashboard.controller.ts      # 3 @Get routes; @Query DTO binding only
├── dashboard.service.ts         # getMetrics / getAgenda / getActivity; @Inject(TENANT_PRISMA) + TenantContext
├── dashboard.module.ts          # controllers:[DashboardController], providers:[DashboardService]
└── dto/
    ├── agenda-query.dto.ts       # createZodDto(schemas.dashboardAgendaQuerySchema)
    └── activity-query.dto.ts     # createZodDto(schemas.dashboardActivityQuerySchema)

apps/api/src/app.module.ts        # EXTEND: import DashboardModule

apps/api/test/e2e/dashboard/
└── dashboard.e2e-spec.ts         # NEW: Supertest — Auth, Tenant Isolation, DTO Validation, Happy Path + M8 edges
```

**Structure Decision**: Follows the established per-feature NestJS layout
(`appointments/`, `patients/`, `soap-notes/`): a thin controller, a single
service injecting the tenant Prisma client + `TenantContext`, Zod DTOs via
`createZodDto`. The global `JwtAuthGuard` (`APP_GUARD` in `app.module.ts`)
already protects every route, so the controller adds no per-route guard.
`TENANT_PRISMA` is already provided app-wide, so `DashboardModule` injects it
without re-declaring the provider (matches `AppointmentModule`).

## Key design rules (carried into tasks)

1. **Tenant isolation, two mechanisms.** `Patient` and `Appointment` reads
   auto-scope (clinicId + `deletedAt: null`) via the extension. **`SoapNote`
   does not** — every SOAP read in this module MUST filter through the patient
   relation: `where: { patient: { clinicId: <tenant>, deletedAt: null } }`
   (Research **D4**). This also transitively excludes soft-deleted patients
   from the activity feed.
2. **Status filters.** Week/Month appointment counts and the agenda exclude
   `CANCELLED` and `NO_SHOW`. Agenda keeps `SCHEDULED | CONFIRMED | COMPLETED`,
   ordered `startsAt ASC`.
3. **Timezone.** Day/week/month boundaries are computed in the **clinic's**
   timezone (read `Clinic.timezone`, default `Asia/Jerusalem`) and converted to
   UTC `{ gte, lt }` bounds by `dateRanges.ts`, reusing the existing
   `zonedToUtc` / `utcToZoned` helpers in `packages/utils/src/date/timezone.ts`.
   Week starts Monday.
4. **Name shape.** The committed agenda schema + the built frontend
   (`AgendaTile.tsx`) consume `patient.firstName` / `patient.lastName`, but the
   `Patient` model stores only `fullName`. The service derives first/last via
   the pure `splitFullName` helper (Research **D2**). The activity item uses
   flat `patientName` = `fullName` directly (no split).
5. **Query validation.** `?date=` and `?limit=` are validated by the two new
   shared Zod schemas, bound through `createZodDto`; a malformed `date` or an
   out-of-range `limit` returns `400` automatically via the global Zod
   validation pipe.

## Complexity Tracking

> No entries — Constitution Check passed with no unjustified violations.
