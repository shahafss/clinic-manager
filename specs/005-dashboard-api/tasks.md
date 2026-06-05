---
description: 'Task list — Feature 005 Dashboard API (M8 backend)'
---

# Tasks: Dashboard API — M8 Backend (Feature 005)

**Input**: Design documents from `/specs/005-dashboard-api/`

**Prerequisites**: [plan.md](./plan.md) (required), [research.md](./research.md) (D1–D8),
[data-model.md](./data-model.md) (read shapes, no new tables),
[contracts/dashboard-api.contract.md](./contracts/dashboard-api.contract.md) (G1–G12),
[quickstart.md](./quickstart.md) (verification + DoD gates).

**No `spec.md`** — this feature is driven from the Master Plan's "Milestone 8 — Clinic
Dashboard" addendum ([specs/001-clinic-management-platform/plan.md](../001-clinic-management-platform/plan.md)
lines 919–1124). The three endpoints are treated as the three user stories; the contract's
behavioural guarantees (G1–G12) are the acceptance criteria.

**Tests**: MANDATORY per Constitution Principle V. Layers: **Jest** unit on the three pure
`packages/utils` helpers; **Supertest** E2E on every endpoint (Auth, Tenant Isolation, DTO
Validation, Happy Path + M8 edges). Cypress dashboard specs already exist in Feature 003 and
will exercise the real API once it ships — no new Cypress task here.

**Tech (from plan.md)**: TypeScript 5 `strict` (no `any`, avoid `as`), NestJS 10, Prisma 5
via the request-scoped `TENANT_PRISMA` client + `TenantContext`, Zod via `nestjs-zod`
`createZodDto`, `@clinic/shared` schemas, `@clinic/utils` pure helpers (`date-fns-tz` already
shipped). **No new runtime dependencies. No DB migration.**

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependency on an incomplete task)
- **[Story]**: `US1` = `/dashboard/metrics`; `US2` = `/dashboard/agenda`; `US3` = `/dashboard/activity`.
  Setup / Foundational / Polish carry no story label.
- Exact file paths are included in every task.

## Story → Endpoint → Guarantee map

| Story   | Endpoint                  | Acceptance (contract)         |
| ------- | ------------------------- | ----------------------------- |
| **US1** | `GET /dashboard/metrics`  | G1, G2, G3, G4, G5, G6, G-ISO |
| **US2** | `GET /dashboard/agenda`   | G1, G7, G8, G9, G10, G-ISO    |
| **US3** | `GET /dashboard/activity` | G1, G11, G12, G-ISO           |

---

## Phase 1: Setup — Shared contract (do FIRST, blocks everything)

**Purpose**: Land the two missing query schemas so DTOs and validation exist before any
controller is wired. The three _response_ schemas already exist in
`packages/shared/src/schemas/dashboard.ts` (do not recreate them — Research D1).

- [x] T001 In `packages/shared/src/schemas/dashboard.ts` add `dashboardAgendaQuerySchema = z.object({ date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional() })` and `dashboardActivityQuerySchema = z.object({ limit: z.coerce.number().int().min(1).max(25).default(10) })`, plus inferred types `DashboardAgendaQuery` / `DashboardActivityQuery` (Research D3). Confirm `packages/shared/src/schemas/index.ts` already re-exports `./dashboard` (it does — verify only).

**Checkpoint**: `pnpm --filter @clinic/shared typecheck` passes; `schemas.dashboardAgendaQuerySchema` and `schemas.dashboardActivityQuerySchema` are importable.

---

## Phase 2: Foundational — Pure utils + module scaffold (blocks all stories)

**Purpose**: All three service methods depend on these pure helpers and on the wired module.
Per Constitution V, write each helper's Jest test alongside (verify it fails, then make it
pass). Helpers must be `node:*`-free (client-bundle safe — build gate).

- [x] T002 [P] Create `packages/utils/src/dashboard/splitFullName.ts` — `splitFullName(fullName: string): { firstName: string; lastName: string }`: trim + collapse whitespace, first token → `firstName`, remainder → `lastName`, single token → `lastName: ''` (Research D2).
- [x] T003 [P] Create `packages/utils/src/dashboard/splitFullName.test.ts` — Jest cases: single token, two tokens, 3+ tokens, leading/trailing/duplicate whitespace, empty string.
- [x] T004 [P] Create `packages/utils/src/dashboard/dateRanges.ts` — `dayRangeUtc(dateYmd, tz)`, `weekRangeUtc(now, tz)` (Monday-start), `monthRangeUtc(now, tz)`, each returning `{ gte: Date; lt: Date }` half-open UTC bounds; build on `zonedToUtc`/`utcToZoned` from `packages/utils/src/date/timezone.ts` (Research D6).
- [x] T005 [P] Create `packages/utils/src/dashboard/dateRanges.test.ts` — Jest cases: Monday/Sunday week boundary, DST spring-forward + fall-back, month rollover (28/29/30/31-day months), `Asia/Jerusalem` default, half-open bound (boundary instant belongs to next range).
- [x] T006 [P] Create `packages/utils/src/dashboard/mergeActivityFeed.ts` — `mergeActivityFeed(patientItems: ActivityItem[], soapItems: ActivityItem[], limit: number): ActivityItem[]`: concat, stable sort by `occurredAt` DESC, `slice(0, limit)` (Research D7). Type via `@clinic/shared` `ActivityItem`.
- [x] T007 [P] Create `packages/utils/src/dashboard/mergeActivityFeed.test.ts` — Jest cases: empty inputs, single source dominates, interleaving by `occurredAt`, exact-tie stability/determinism, `limit` truncation, `limit > total` returns all.
- [x] T008 In `packages/utils/src/dashboard/index.ts` re-export `splitFullName`, `dateRanges`, `mergeActivityFeed`.
- [x] T009 Scaffold the module: `apps/api/src/dashboard/dashboard.module.ts` (`controllers: [DashboardController]`, `providers: [DashboardService]`), an empty `dashboard.controller.ts` (`@ApiTags('dashboard')`, `@ApiBearerAuth()`, `@Controller('dashboard')`), and a `dashboard.service.ts` shell injecting `@Inject(TENANT_PRISMA) db` + `TenantContext` (mirror `AppointmentService`/`AppointmentModule`). Register `DashboardModule` in `apps/api/src/app.module.ts` (Research D8).
- [x] T010 [P] Create the two DTOs: `apps/api/src/dashboard/dto/agenda-query.dto.ts` = `createZodDto(schemas.dashboardAgendaQuerySchema)`, `apps/api/src/dashboard/dto/activity-query.dto.ts` = `createZodDto(schemas.dashboardActivityQuerySchema)`.
- [x] T011 Add a private `resolveClinicTimezone()` to `DashboardService` — read `Clinic.timezone` for `this.tenant.clinicId` (default `Asia/Jerusalem`); used by US1/US2 (data-model "Clinic").

**Checkpoint**: `pnpm --filter @clinic/utils test` green; `pnpm --filter api typecheck` passes with the empty controller/service wired and `DashboardModule` registered.

---

## Phase 3: User Story 1 — `GET /dashboard/metrics` (Priority: P1) 🎯 MVP

**Goal**: Return `{ activePatients, appointmentsThisWeek, appointmentsThisMonth, soapNotesThisMonth }` for the caller's clinic.

**Independent Test**: hit `/dashboard/metrics` for a seeded clinic → correct four integers; empty clinic → all `0`; soft-deleted/cancelled rows excluded.

### Tests for User Story 1 (REQUIRED) ⚠️

- [x] T012 [US1] Create `apps/api/test/e2e/dashboard/dashboard.e2e-spec.ts` with the `/dashboard/metrics` block: 401 without token (**G1**); happy path returns four non-negative integers; empty clinic → all `0` (**G6**); soft-deleted patient excluded from `activePatients` (**G2**); `CANCELLED`/`NO_SHOW` excluded from week/month counts (**G3/G4**); `soapNotesThisMonth` counts only current month (**G5**). Write first; ensure it fails.

### Implementation for User Story 1

- [x] T013 [US1] Implement `DashboardService.getMetrics(): Promise<schemas.DashboardMetrics>` — `Promise.all` of: `patient.count()`; `appointment.count({ where: { startsAt: weekRangeUtc(...), status: { notIn: ['CANCELLED','NO_SHOW'] } } })`; same for `monthRangeUtc`; `soapNote.count({ where: { createdAt: monthRangeUtc(...), patient: { clinicId: this.tenant.clinicId, deletedAt: null } } })` (**D4/D5/D6**). Use `resolveClinicTimezone()`.
- [x] T014 [US1] Add `@Get('metrics')` to `DashboardController` returning `this.service.getMetrics()` (routing + binding only).

**Checkpoint**: T012 passes; metrics endpoint live and tenant-safe.

---

## Phase 4: User Story 2 — `GET /dashboard/agenda` (Priority: P2)

**Goal**: Return a given local day's appointments joined with patient + treatment type.

**Independent Test**: `/dashboard/agenda` (today) and `?date=YYYY-MM-DD` → ordered items with `patient.{firstName,lastName}` + `treatmentType.{name,color}`; bad date → 400.

### Tests for User Story 2 (REQUIRED) ⚠️

- [x] T015 [US2] Add the `/dashboard/agenda` block to `dashboard.e2e-spec.ts`: 401 (**G1**); happy path shape incl. nested `patient`/`treatmentType` (**G9**); `?date=bogus` and `2026-13-40` → 400 (**G7**); cancelled/no-show excluded + `startsAt ASC` (**G8**); empty day → `{ date, items: [] }` (**G6**); late-evening `Asia/Jerusalem` appt that is "tomorrow UTC" lands on today (**G10**). (Same file as T012 — sequential.)

### Implementation for User Story 2

- [x] T016 [US2] Implement `DashboardService.getAgenda(query: schemas.DashboardAgendaQuery): Promise<schemas.DashboardAgenda>` — resolve day (`query.date` or today) → `dayRangeUtc(...)`; one `appointment.findMany({ where: { startsAt: {gte,lt}, status: { in: ['SCHEDULED','CONFIRMED','COMPLETED'] } }, orderBy: { startsAt: 'asc' }, include: { patient: { select: { id: true, fullName: true } }, treatmentType: { select: { name: true, color: true } } } })`; map each row to the agenda item, deriving `patient.firstName/lastName` via `splitFullName(row.patient.fullName)` (**D2**). Return `{ date, items }`.
- [x] T017 [US2] Add `@Get('agenda')` with `@Query() query: AgendaQueryDto` returning `this.service.getAgenda(query)`.

**Checkpoint**: T015 passes; agenda endpoint live, tz-correct, single-query (no N+1).

---

## Phase 5: User Story 3 — `GET /dashboard/activity` (Priority: P3)

**Goal**: Return a newest-first merged feed of recent patient additions + SOAP notes.

**Independent Test**: `/dashboard/activity?limit=N` → discriminated-union items, newest-first; `limit` out of `1..25` → 400; soft-deleted patients absent.

### Tests for User Story 3 (REQUIRED) ⚠️

- [x] T018 [US3] Add the `/dashboard/activity` block to `dashboard.e2e-spec.ts`: 401 (**G1**); happy path returns discriminated-union items, newest-first, default limit 10 (**G12**); `?limit=0`, `?limit=99`, `?limit=abc` → 400 (**G11**); soft-deleted patient's notes/addition absent (**G12**); empty clinic → `{ items: [] }` (**G6**). (Same file — sequential.)

### Implementation for User Story 3

- [x] T019 [US3] Implement `DashboardService.getActivity(query: schemas.DashboardActivityQuery): Promise<schemas.DashboardActivity>` — `Promise.all` of: `patient.findMany({ orderBy: { createdAt: 'desc' }, take: limit, select: { id: true, fullName: true, createdAt: true } })` → `patient_added` items; `soapNote.findMany({ where: { patient: { clinicId: this.tenant.clinicId, deletedAt: null } }, orderBy: { createdAt: 'desc' }, take: limit, select: { id: true, createdAt: true, patient: { select: { id: true, fullName: true } } } })` → `soap_note_created` items (**D4**). Map to `ActivityItem` (`patientName` = `fullName`), then `mergeActivityFeed(patientItems, soapItems, limit)` (**D7**).
- [x] T020 [US3] Add `@Get('activity')` with `@Query() query: ActivityQueryDto` returning `this.service.getActivity(query)`.

**Checkpoint**: T018 passes; activity endpoint live, capped, tenant-safe.

---

## Phase 6: Cross-cutting — Isolation suite, polish & DoD gates

**Purpose**: Prove the isolation invariant across all three endpoints and pass the Definition of Done.

- [x] T021 Add the cross-tenant block to `dashboard.e2e-spec.ts` (**G-ISO**): seed clinic A (7 patients / 3 today-appts / 2 SOAP) and clinic B (99 / 99 / 99); log in as A; assert all three responses contain only A's counts/items and **no** clinic B id, name, or count appears anywhere.
- [x] T022 [P] Verify the OpenAPI/Swagger doc lists the three routes under the `dashboard` tag (decorators only — no logic).
- [x] T023 Run `quickstart.md` verification checklist (G1–G12 + G-ISO) against a locally running API.
- [x] T024 **DoD gates in order**: `pnpm turbo run typecheck` → `pnpm --filter @clinic/utils test` + `pnpm --filter api test:e2e` → `pnpm turbo run build`. All green = M8 backend complete.

---

## Phase 7: Treatment Mix live data (post-M8 addition — 2026-06-05)

**Goal**: Replace the "Coming Soon" placeholder in `TreatmentMixTile` with real treatment-type distribution data served by `GET /dashboard/metrics`. No new endpoint — extend the existing metrics response.

- [x] T025 **Backend** — extend `dashboardMetricsResponseSchema` in `packages/shared/src/schemas/dashboard.ts` with `treatmentMix: z.array(treatmentMixItemSchema)` (items: `{ name, color, count }`). Add `TreatmentMixItem` inferred type. Rebuild `@clinic/shared`. In `DashboardService.getMetrics()` add a 5th parallel `appointment.groupBy(['treatmentTypeId'])` for the current month (same status filter as `appointmentsThisMonth`), then a sequential `treatmentType.findMany` scoped by `{ id: { in: treatmentTypeIds } }` to resolve names + `colorHex` (mapped to `color`). Results ordered desc by count. `treatmentMix: []` when no appointments. **Frontend** — update `Legend` component: replace `labelKey: string` (i18n) with `label: string` (raw). Create `TreatmentMixTileSkeleton` + CSS module (shimmer donut + legend rows). Rewrite `TreatmentMixTile`: drop `ComingSoonOverlay` + placeholder imports, connect `useDashboardMetrics()`, render real donut + legend, handle `isPending` → skeleton, `isError` → inline retry, empty mix → empty-state message. Add `treatmentMix.empty` key to `he.json` + `en.json`. Remove `treatmentMix` from `placeholderDashboardWidgets` in `widgetConfig.ts`. **Tests** — extend E2E `dashboard.e2e-spec.ts` metrics block: empty-clinic → `treatmentMix: []`; happy-path shape (`name/color/count`); CANCELLED/NO_SHOW excluded; sorted desc by count. All 22 → 24 E2E tests green (2 updated + 2 new); `pnpm turbo run typecheck` and `pnpm turbo run build` pass.

---

## Dependencies & Execution Order

### Phase dependencies

- **Setup (Phase 1)**: no deps — start immediately. Blocks all DTO/service work.
- **Foundational (Phase 2)**: depends on Phase 1 (schemas). Blocks all stories.
- **User Stories (Phases 3–5)**: each depends only on Phase 2. US1 → US2 → US3 by priority, but each is independently testable. They share `dashboard.e2e-spec.ts` and `dashboard.service.ts`/`dashboard.controller.ts`, so within those files the story tasks are sequential (not [P]).
- **Polish (Phase 6)**: depends on all three stories.

### Within each user story

- Test task first (write, watch it fail) → service method → controller route.
- Service before controller (controller is binding-only).

### Parallel opportunities

- Phase 2: T002–T007 are [P] (distinct files); T008 waits on T002/T004/T006; T010 [P] after T001.
- Across stories: the three service methods are independent logic, but they live in one service file → coordinate edits; the safest parallelism is the **pure utils** (Phase 2) and the **DTOs** (T010).

## Parallel Example: Phase 2 utils

```bash
Task: "splitFullName.ts + splitFullName.test.ts"      # T002, T003
Task: "dateRanges.ts + dateRanges.test.ts"            # T004, T005
Task: "mergeActivityFeed.ts + mergeActivityFeed.test.ts"  # T006, T007
```

## Implementation Strategy

### MVP first (US1 only)

1. Phase 1 (shared query schemas) → Phase 2 (utils + module scaffold).
2. Phase 3 (metrics) → STOP & VALIDATE: `/dashboard/metrics` live and tenant-safe.
3. The dashboard's KPI tiles now show real data — demoable MVP.

### Incremental delivery

US1 (metrics) → US2 (agenda) → US3 (activity), each green and isolation-safe before the next, then Phase 6 isolation suite + DoD gates.

## Notes

- [P] = different files, no dependency on an incomplete task.
- **Critical correction (D4)**: `SoapNote` is NOT auto-scoped — every SOAP query MUST filter `patient: { clinicId, deletedAt: null }`. Do not assume the extension covers it.
- **Name shape (D2)**: agenda needs `firstName`/`lastName` but the DB stores `fullName` — always go through `splitFullName`.
- No DB migration, no new dependency. Verify response shapes against the committed `packages/shared/src/schemas/dashboard.ts` (the source of truth — D1).
- Git is managed manually by the maintainer — no commits performed by tooling.
