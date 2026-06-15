# Tasks: Production-Readiness & Launch — Sub-phase 009-B (Dashboard)

**Input**: Design documents from `specs/009-production-readiness/`

**Scope**: 009-B only — M8 Dashboard (Metrics, Agenda, Activity) + three new widgets (Action Items, Follow-ups, Birthdays) + `Patient.dateOfBirth` migration + Toast primitive. Sub-phases C and D are not in this file.

**Prerequisites**: 009-A (Hardening) fully complete and verified, including `SoapNote.clinicId` migration (B1) — required for safe SoapNote joins in Action Items.

**Tests**: Per the project constitution (Principle V — Test-Backed Delivery), tests are MANDATORY. Every utility ships Jest unit tests covering edge cases; every new API endpoint ships Supertest E2E (Auth 401, Tenant Isolation cross-clinic probe, DTO/Query Validation 400, Happy Path, empty-clinic `{ items: [] }`); the full dashboard flow ships a Cypress E2E spec.

---

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no unresolved dependencies on incomplete tasks)
- **[Story]**: Widget story label (US1–US4)
- All file paths are relative to repo root

---

## Phase 1: Setup

**Purpose**: Scaffold the NestJS DashboardModule skeleton and create the shared Zod schema file so all subsequent phases have a stable import target.

- [X] T001 Scaffold `DashboardModule` shell files — `apps/api/src/dashboard/dashboard.module.ts`, `apps/api/src/dashboard/dashboard.controller.ts`, `apps/api/src/dashboard/dashboard.service.ts` (empty class bodies, no logic yet)
- [X] T002 [P] Create `packages/shared/src/schemas/dashboard.ts` with Zod schemas for all six widget response shapes: `metricsResponseSchema`, `agendaItemSchema`, `agendaResponseSchema`, `activityItemSchema` (discriminated union on `type`: `patient_added | soap_note_created`), `activityResponseSchema`, `actionItemSchema` (discriminated union on `type`: `unconfirmed_appointment | missing_soap_note | reminder_failed`), `actionItemsResponseSchema`, `followUpItemSchema`, `followUpsResponseSchema`, `birthdayItemSchema`, `birthdaysResponseSchema`; also `dashboardAgendaQuerySchema` (`z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional()`), `dashboardActivityQuerySchema` (`z.coerce.number().int().min(1).max(25).default(10).optional()`), `followUpsQuerySchema` (`z.coerce.number().int().min(1).max(26).default(4).optional()`), `birthdaysQuerySchema` (`z.coerce.number().int().min(1).max(31).default(7).optional()`); export all inferred TS types via `z.infer`
- [X] T003 [P] Create `apps/web/src/features/dashboard/` directory tree with `api/` and `components/` subdirectories (empty `index.ts` stub in each)

**Checkpoint**: Phase 1 complete — module shells exist, shared types importable, no TypeScript errors.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Database migration and cross-cutting wiring that must be in place before any user story can be implemented or tested.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete.

- [X] T004 Run Prisma migration to add `Patient.dateOfBirth DateTime? @db.Date` — execute `pnpm --filter @clinic/db prisma migrate dev --name add-patient-date-of-birth` and commit the generated migration file under `packages/db/prisma/migrations/`
- [X] T005 [P] Update `patientSchema` in `packages/shared/src/schemas/patient.ts` to add `dateOfBirth: z.coerce.date().max(new Date(), { message: 'Date of birth cannot be in the future' }).optional()` — include it in both create and update schema variants
- [X] T006 [P] Add an optional `dateOfBirth` date input field to `PatientForm` in `apps/web/src/features/patients/components/PatientForm.tsx` — `<input type="date">` with Tailwind classes, bound to the updated `patientSchema`, shown below existing fields
- [X] T007 Register `DashboardModule` in the `imports` array of `apps/api/src/app.module.ts`

**Checkpoint**: `pnpm turbo run typecheck` passes; migration applied; `DashboardModule` wired into app.

---

## Phase 3: User Story 1 — M8 Core Dashboard (Metrics, Agenda, Activity) 🎯 MVP

**Goal**: Implement the three M8 endpoints exactly as specified in `specs/001-clinic-management-platform/contracts/dashboard.md` and render them on the dashboard page.

**Independent Test**: `GET /dashboard/metrics` returns four non-negative integer counts; `GET /dashboard/agenda` returns today's appointments ordered `startsAt ASC`; `GET /dashboard/activity` returns a merged newest-first feed; the `/dashboard` route renders all three widgets without errors.

### Utils

- [X] T008 [US1] Implement `mergeActivityFeed(patients, soapNotes, limit)` pure helper in `packages/utils/src/dashboard/mergeActivityFeed.ts` — accepts two typed arrays each shaped `{ id: string; createdAt: Date; patient: { id: string; firstName: string; lastName: string } }`, maps patients to `type: 'patient_added'` and soapNotes to `type: 'soap_note_created'`, merges, sorts descending by `createdAt`, slices to `limit`; stable sort when timestamps are equal
- [X] T009 [P] [US1] Jest unit tests for `mergeActivityFeed` in `packages/utils/src/dashboard/mergeActivityFeed.test.ts` — covers: merge + sort correctness, limit cap respected, both inputs empty returns `[]`, stable sort on equal `createdAt`, each discriminated-union type preserved in output

### API

- [X] T010 [US1] Implement `DashboardService.getMetrics(clinicId: string)` in `apps/api/src/dashboard/dashboard.service.ts` — four parallel `prisma.<model>.count()` calls via `Promise.all`: `activePatients` (Patient where `deletedAt: null`), `appointmentsThisWeek` (Appointment `startsAt` in current Mon–Sun week in clinic TZ, status not `CANCELLED`/`NO_SHOW`), `appointmentsThisMonth` (Appointment `startsAt` in current calendar month in clinic TZ, same exclusions), `soapNotesThisMonth` (SoapNote `createdAt` in current calendar month in clinic TZ); derive week/month boundaries via `date-fns-tz` `startOfWeek`/`endOfWeek`/`startOfMonth`/`endOfMonth` with clinic's `timezone` field
- [X] T011 [US1] Implement `DashboardService.getAgenda(clinicId: string, date?: string)` in `apps/api/src/dashboard/dashboard.service.ts` — parses optional `date` param (defaults to today in clinic TZ), computes `[startOfDayInTz, endOfDayInTz)` via `date-fns-tz`, runs a single `prisma.appointment.findMany` with `include: { patient: { select: { id: true, firstName: true, lastName: true } }, treatmentType: { select: { name: true, color: true } } }` filtered to `startsAt` in window and `status IN [SCHEDULED, CONFIRMED, COMPLETED]`, ordered `startsAt ASC`
- [X] T012 [US1] Implement `DashboardService.getActivity(clinicId: string, limit: number)` in `apps/api/src/dashboard/dashboard.service.ts` — two parallel `findMany` calls via `Promise.all`: recent patients (`deletedAt: null`, `orderBy: { createdAt: 'desc' }`, `take: limit`) and recent SoapNotes (`orderBy: { createdAt: 'desc' }`, `take: limit`, `include: { patient: { select: { id, firstName, lastName } } }`); then calls `mergeActivityFeed` from `packages/utils`
- [X] T013 [US1] Implement `DashboardController` in `apps/api/src/dashboard/dashboard.controller.ts` — `@Controller('dashboard')`; inject `DashboardService` and request-scoped `TenantContext`; `@Get('metrics')` calls `getMetrics`; `@Get('agenda')` validates query via `dashboardAgendaQuerySchema` then calls `getAgenda`; `@Get('activity')` validates query via `dashboardActivityQuerySchema` then calls `getActivity`; all decorated with `@UseGuards(JwtAuthGuard)`
- [X] T014 [US1] Write Supertest E2E suite for all three M8 endpoints in `apps/api/test/dashboard.e2e-spec.ts` — per endpoint: no token → 401; clinic-B token cannot see clinic-A data (cross-clinic probe); `GET /dashboard/agenda?date=bogus` → 400; `GET /dashboard/activity?limit=99` → 400; happy path with seeded data returns correct counts/shapes; empty clinic returns `{ activePatients: 0, ... }` / `{ items: [] }` — never `null`

### Frontend

- [X] T015 [P] [US1] Create `useDashboardMetrics`, `useDashboardAgenda`, `useDashboardActivity` React Query hooks in `apps/web/src/features/dashboard/api/useMetrics.ts`, `useAgenda.ts`, `useActivity.ts` — GET `/api/dashboard/metrics`, `/api/dashboard/agenda`, `/api/dashboard/activity`; query keys `['dashboard','metrics']`, `['dashboard','agenda',date]`, `['dashboard','activity']`; `staleTime: 30_000`; parse via the Zod schemas from `packages/shared`
- [X] T016 [P] [US1] Create `MetricsWidget` in `apps/web/src/features/dashboard/components/MetricsWidget.tsx` — renders four stat cards (`activePatients`, `appointmentsThisWeek`, `appointmentsThisMonth`, `soapNotesThisMonth`) in a Tailwind `grid-cols-2 md:grid-cols-4` layout; `animate-pulse` skeleton while loading; error-state message on query error
- [X] T017 [P] [US1] Create `AgendaWidget` in `apps/web/src/features/dashboard/components/AgendaWidget.tsx` — renders today's appointment list rows with patient name, time range, status badge using Tailwind; empty state "No appointments today"; skeleton while loading
- [X] T018 [P] [US1] Create `ActivityWidget` in `apps/web/src/features/dashboard/components/ActivityWidget.tsx` — renders the merged feed; switches on `item.type` to show distinct icon for `patient_added` vs `soap_note_created`; empty state "No recent activity"; skeleton while loading
- [X] T019 [US1] Create `DashboardPageClient` in `apps/web/src/app/[locale]/(app)/dashboard/DashboardPageClient.tsx` — `"use client"` Client Component; composes `MetricsWidget`, `AgendaWidget`, `ActivityWidget` in a Tailwind responsive layout
- [X] T020 [US1] Create dashboard page shell `apps/web/src/app/[locale]/(app)/dashboard/page.tsx` — thin Server Component; exports `metadata`; renders `<DashboardPageClient />`; no data fetching

**Checkpoint**: `/dashboard` route renders Metrics, Agenda, and Activity widgets; all M8 E2E tests pass.

---

## Phase 4: User Story 2 — Action Items Widget

**Goal**: Surface unconfirmed appointments, documentation debt (completed appointments with no SOAP note), and reminder failures as a prioritized to-do list.

**Independent Test**: `GET /dashboard/action-items` returns items in each of the three categories from seeded data; tenant isolation probe passes; empty clinic returns `{ items: [] }`.

### Utils

- [X] T021 [US2] Implement `buildActionItems(unconfirmed, missingSoap, reminderFailed)` pure helper in `packages/utils/src/dashboard/buildActionItems.ts` — accepts three typed arrays (each already capped at 25 by caller), merges them preserving each item's discriminated-union `type` tag, sorts by urgency order (`unconfirmed_appointment` → `missing_soap_note` → `reminder_failed`) then chronologically within each category; returns typed `ActionItem[]`
- [X] T022 [P] [US2] Jest unit tests for `buildActionItems` in `packages/utils/src/dashboard/buildActionItems.test.ts` — covers: sort order across all three categories, partial inputs (one or two arrays empty), all three arrays empty returns `[]`, items within a category ordered chronologically

### API

- [X] T023 [US2] Implement `DashboardService.getActionItems(clinicId: string)` in `apps/api/src/dashboard/dashboard.service.ts` — three parallel `prisma.appointment.findMany` calls via `Promise.all`: (1) `status = SCHEDULED` and `startsAt` within next 24 h, `include: { patient: { select: { id, fullName } } }`, `take: 25`; (2) `status = COMPLETED` and `endsAt > now − 7d` and `soapNote: { none: {} }`, `include: patient`, `take: 25`; (3) `reminderState = FAILED`, `include: patient`, `take: 25`; passes results to `buildActionItems` from `packages/utils`
- [X] T024 [US2] Add `@Get('action-items')` to `DashboardController` in `apps/api/src/dashboard/dashboard.controller.ts` — no query params; calls `dashboardService.getActionItems(tenantContext.clinicId)`; returns `actionItemsResponseSchema`-shaped response
- [X] T025 [US2] Add Supertest E2E tests for `GET /dashboard/action-items` to `apps/api/test/dashboard.e2e-spec.ts` — Auth (401), Tenant Isolation cross-clinic probe, Happy Path with seeded unconfirmed/undocumented appointments, empty clinic returns `{ items: [] }`

### Frontend

- [X] T026 [P] [US2] Create `useActionItems` React Query hook in `apps/web/src/features/dashboard/api/useActionItems.ts` — GET `/api/dashboard/action-items`; key `['dashboard','action-items']`; `staleTime: 30_000`; parse via `actionItemsResponseSchema`
- [X] T027 [US2] Create `ActionItemsWidget` in `apps/web/src/features/dashboard/components/ActionItemsWidget.tsx` — renders a to-do list; switches on each `item.type` to show appropriate icon and label; empty state "All caught up"; skeleton while loading
- [X] T028 [US2] Add `<ActionItemsWidget />` to `apps/web/src/app/[locale]/(app)/dashboard/DashboardPageClient.tsx`

**Checkpoint**: `GET /dashboard/action-items` E2E passes; `ActionItemsWidget` renders on the dashboard.

---

## Phase 5: User Story 3 — Follow-ups Widget

**Goal**: Surface patients whose last appointment was completed more than N weeks ago with no future booking — the re-book revenue driver.

**Independent Test**: `GET /dashboard/follow-ups?weeks=2` returns patients due a re-book ordered `lastVisitAt ASC`; `?weeks=99` returns 400; patient with a future appointment is excluded; tenant isolation probe passes.

### Utils

- [X] T029 [US3] Implement `followUpCutoffDate(weeks: number, now: Date): Date` pure helper in `packages/utils/src/dashboard/followUpWindow.ts` — returns `now − weeks * 7 * 24 * 60 * 60 * 1000` as a `Date`; no timezone dependency (pure arithmetic on ms)
- [X] T030 [P] [US3] Jest unit tests for `followUpWindow` in `packages/utils/src/dashboard/followUpWindow.test.ts` — covers: 4-week default cutoff, 1-week boundary, 26-week boundary, result is always strictly before `now`, result for `weeks=0` is rejected at the service layer (test the util returns `now` for 0, assert service validates `weeks >= 1`)

### API

- [X] T031 [US3] Implement `DashboardService.getFollowUps(clinicId: string, weeks: number)` in `apps/api/src/dashboard/dashboard.service.ts` — computes cutoff via `followUpCutoffDate`; queries patients via `prisma.patient.findMany` where `deletedAt: null` and `appointments: { some: { status: { in: ['COMPLETED', 'SCHEDULED', 'CONFIRMED'] }, endsAt: { lt: cutoff } } }` and `appointments: { none: { status: { notIn: ['CANCELLED', 'NO_SHOW'] }, startsAt: { gt: new Date() } } }`; includes `{ id, fullName, phoneE164 }` and the `endsAt` of the most recent completed appointment as `lastVisitAt`; ordered `lastVisitAt ASC`; `take: 50`
- [X] T032 [US3] Add `@Get('follow-ups')` to `DashboardController` in `apps/api/src/dashboard/dashboard.controller.ts` — validates `?weeks=` via `followUpsQuerySchema` (int, min 1, max 26, default 4); calls `dashboardService.getFollowUps(tenantContext.clinicId, weeks)`
- [X] T033 [US3] Add Supertest E2E tests for `GET /dashboard/follow-ups` to `apps/api/test/dashboard.e2e-spec.ts` — Auth (401), Tenant Isolation, `?weeks=0` → 400, `?weeks=27` → 400, `?weeks=abc` → 400, Happy Path (seeded patient with old completed appt appears), patient with future appt excluded, empty clinic returns `{ items: [] }`

### Frontend

- [X] T034 [P] [US3] Create `useFollowUps(weeks?: number)` React Query hook in `apps/web/src/features/dashboard/api/useFollowUps.ts` — GET `/api/dashboard/follow-ups?weeks=${weeks ?? 4}`; key `['dashboard','follow-ups', weeks]`; `staleTime: 30_000`; parse via `followUpsResponseSchema`
- [X] T035 [US3] Create `FollowUpsWidget` in `apps/web/src/features/dashboard/components/FollowUpsWidget.tsx` — renders a list with `fullName`, `phoneE164`, `weeksSinceLastVisit`; empty state "No follow-ups due"; skeleton while loading
- [X] T036 [US3] Add `<FollowUpsWidget />` to `apps/web/src/app/[locale]/(app)/dashboard/DashboardPageClient.tsx`

**Checkpoint**: `GET /dashboard/follow-ups` E2E passes; `FollowUpsWidget` renders on the dashboard.

---

## Phase 6: User Story 4 — Birthdays Widget

**Goal**: Show patients whose birthday (month/day) falls within a configurable day window using the `Patient.dateOfBirth` column added in Phase 2.

**Independent Test**: `GET /dashboard/birthdays?days=30` returns patients with a birthday in the window; Feb 29 born person in non-leap year resolves to Feb 28; year-wrap window returns patients in both Dec and Jan; patients without `dateOfBirth` are excluded; tenant isolation probe passes.

### Utils

- [X] T037 [US4] Implement `birthdayWindow` pure helper in `packages/utils/src/dashboard/birthdayWindow.ts` — exports three functions: `getBirthdayWindowDates(now: Date, days: number, timeZone: string): Array<{ month: number; day: number }>` (generates month/day pairs for the window in clinic TZ; handles year wrap; handles Feb 29 in non-leap years → Feb 28); `getNextBirthday(dob: Date, now: Date, timeZone: string): Date`; `getTurningAge(dob: Date, referenceYear: number): number`
- [X] T038 [P] [US4] Jest unit tests for `birthdayWindow` in `packages/utils/src/dashboard/birthdayWindow.test.ts` — covers: Feb 29 dob in non-leap year → Feb 28 appears in window; window crossing Dec 31 / Jan 1; `days=1` (today only); `days=31`; correct `turningAge` on birthday vs day before; `getNextBirthday` in a year-wrap window; clinic `timeZone: 'Asia/Jerusalem'`

### API

- [X] T039 [US4] Implement `DashboardService.getBirthdays(clinicId: string, days: number)` in `apps/api/src/dashboard/dashboard.service.ts` — fetches active patients where `dateOfBirth IS NOT NULL` via tenant-scoped context; computes window pairs via `getBirthdayWindowDates`; filters patients in-memory by matching `(month, day)` of their `dateOfBirth` against the window pairs; maps each match to `{ patient: { id, fullName }, dateOfBirth, nextBirthday, turningAge }` using the util helpers; returns as `birthdaysResponseSchema`
- [X] T040 [US4] Add `@Get('birthdays')` to `DashboardController` in `apps/api/src/dashboard/dashboard.controller.ts` — validates `?days=` via `birthdaysQuerySchema` (int, min 1, max 31, default 7); calls `dashboardService.getBirthdays(tenantContext.clinicId, days)`
- [X] T041 [US4] Add Supertest E2E tests for `GET /dashboard/birthdays` to `apps/api/test/dashboard.e2e-spec.ts` — Auth (401), Tenant Isolation, `?days=0` → 400, `?days=32` → 400, Happy Path (seeded patient with birthday in window appears), patient without `dateOfBirth` excluded, patient outside window excluded, empty clinic returns `{ items: [] }`

### Frontend

- [X] T042 [P] [US4] Create `useBirthdays(days?: number)` React Query hook in `apps/web/src/features/dashboard/api/useBirthdays.ts` — GET `/api/dashboard/birthdays?days=${days ?? 7}`; key `['dashboard','birthdays', days]`; `staleTime: 30_000`; parse via `birthdaysResponseSchema`
- [X] T043 [US4] Create `BirthdaysWidget` in `apps/web/src/features/dashboard/components/BirthdaysWidget.tsx` — renders a list with `fullName`, `nextBirthday` formatted as locale date string, `turningAge`; empty state "No upcoming birthdays"; skeleton while loading
- [X] T044 [US4] Add `<BirthdaysWidget />` to `apps/web/src/app/[locale]/(app)/dashboard/DashboardPageClient.tsx`

**Checkpoint**: `GET /dashboard/birthdays` E2E passes; `BirthdaysWidget` renders on the dashboard; all four user stories independently functional.

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Toast primitive (the standard mutation-feedback surface that lands in 009-B per the plan) and Cypress dashboard E2E flow.

- [X] T045 Implement `ToastProvider` context + `useToast()` hook in `apps/web/src/components/Toast/ToastProvider.tsx` — in-house, no library; React context with `addToast(message: string, variant: 'success' | 'error' | 'info'): void` API; renders a portal `<div aria-live="polite">` appended to `document.body`; individual toasts auto-dismiss after 4 000 ms; CSS Module `Toast.module.css` for positioning (`inset-inline-end` + `inset-block-end` for RTL-safe logical placement) and slide-in animation with `@media (prefers-reduced-motion: reduce)` guard
- [X] T046 [P] Create `Toast` display component in `apps/web/src/components/Toast/Toast.tsx` — one component per file; renders a single toast item with variant-specific icon and color class; accepts `onDismiss: () => void` callback for the × button
- [X] T047 Wire `<ToastProvider>` into the authenticated layout `apps/web/src/app/[locale]/(app)/layout.tsx` so all dashboard mutations can call `useToast()` from any child widget
- [X] T048 Write Cypress E2E dashboard flow spec in `apps/web/cypress/e2e/dashboard.cy.ts` — seeds a clinic via the test API; logs in; navigates to `/[locale]/dashboard`; asserts `MetricsWidget` renders four stat cards; asserts `AgendaWidget` mounts (empty state acceptable); asserts `ActionItemsWidget`, `FollowUpsWidget`, `BirthdaysWidget` mount without throwing; asserts no uncaught console errors

---

## Phase 8: Verification Gates

**Purpose**: Constitutional gates that MUST all pass (in order) before 009-B is declared complete.

- [X] T049 Run `pnpm turbo run typecheck` — resolve every TypeScript error across `packages/shared`, `packages/utils`, `apps/api`, and `apps/web` before proceeding to T050
- [X] T050 Run `pnpm --filter api test:e2e` — all dashboard Supertest E2E tests must pass (metrics, agenda, activity, action-items, follow-ups, birthdays suites green)
- [X] T051 Run `pnpm --filter web test:e2e` — Cypress `dashboard.cy.ts` spec must pass
- [X] T052 Run `pnpm turbo run build` — production build must succeed with zero errors; this is the only gate that catches Next.js client-bundle violations (e.g., a server-only import pulled into a Client Component via a barrel) that typecheck and unit tests miss

---

## Phase 9: Post-009-B Bugfixes (branch `dashboard-widgets-fixes`)

**Purpose**: Defects found after 009-B closed, fixed on the dashboard-widgets-fixes branch.

- [X] T053 Fix split-brain auth state: `AppHeader`/`DashboardHero` (the `['auth','me']` query) stuck on a guest state while domain data fetched fine. Root cause: `fetchCurrentUser` gated on the JS-readable `is_logged_in` cookie and cached a `null` (treated by React Query as success, never refetched) whenever that indicator drifted out of sync with the valid httpOnly `refresh_token` cookie. Fix in `apps/web/src/lib/dashboard-api.ts` (trust an in-memory access token over the indicator; broadcast `onTokenRefresh` on every successful refresh), `apps/web/src/components/QueryProvider/QueryProvider.tsx` (invalidate `CURRENT_USER_QUERY_KEY` on refresh), and `apps/web/src/features/auth/api/useCurrentUser.ts` (export shared `CURRENT_USER_QUERY_KEY`). Regression test added to `apps/web/cypress/e2e/global-header.cy.ts`.
- [X] T055 Fix two production-only edge cases. (a) React hydration mismatch (#422/#425) on the dashboard: `DashboardHero` rendered `useNow()`-based greeting + weekday eagerly during SSR (UTC server vs local client; intl config sets no `timeZone`/`now`). Added `apps/web/src/lib/useMounted.ts` and gated the time-local text behind it with a deterministic `hero.greetingGeneric` fallback (en+he). The other tiles (Agenda/Activity/Birthdays) were already immune — they render skeletons until client data loads. (b) Auth cookie deletion on rapid F5 (5+/s): frontend `fetchCurrentUser` (`apps/web/src/lib/dashboard-api.ts`) cleared `is_logged_in` on ANY refresh error — now only on a definitive 401, never on a 429/transient; backend `refresh()` (`apps/api/src/auth/auth.service.ts`) now serializes concurrent same-token refreshes with `SELECT … FOR UPDATE` in an interactive `$transaction` (first rotates, the rest hit the grace branch) so simultaneous reads can't cascade into reuse-detection. Tests: new concurrent-replay e2e (17/17 auth green) + Cypress 429-persistence test in `global-header.cy.ts`.
- [X] T056 Fix aggressive false-positive 429s on `/auth/refresh` (locked out after ~4 hard reloads, even on localhost). **Root cause:** in `@nestjs/throttler` v6 every *named* throttler defined in `ThrottlerModule.forRoot([...])` applies to *every* route, and `@Throttle({ name: {} })` only *overrides* a named bucket — it does not exclude the others. So `/auth/refresh` was simultaneously subject to `default`(100), `login`(5), `signup`(3) and `refresh`(60); the strictest — `signup` at 3/min — silently capped the route and tripped on the 4th request (the `login` route was likewise capped at 3/min). Bumping the `refresh` bucket alone (initial T056 attempt) was a no-op because `signup` was the binding constraint. TTL units were never the issue (`ttl: 60_000` ms is correct for v6). **Fix:** collapsed `app.module.ts` to a single `default` throttler (100/min) and apply per-route auth limits by overriding it via `@Throttle({ default: { ttl: 60_000, limit } })` in `auth.controller.ts` (signup 3, login 5, refresh 60) — no cross-contamination. Also added `skipIf: () => process.env.NODE_ENV !== 'production'` so rate limiting is fully disabled in local dev/test and only enforced in production.
- [X] T054 Fix the deeper architectural cause behind T053's symptoms — race-unsafe refresh-token rotation. The access token is memory-only by design (ADR-0001), so every page reload forces a `/auth/refresh` → rotation; the endpoint's zero-tolerance reuse detection meant rapid reloads / concurrent tabs replayed an already-rotated cookie and triggered a full-family revocation (session loss + `is_logged_in` deletion / flicker). Added a rotation grace window: new `RefreshToken.replacedByHash` column (`packages/db/prisma/schema.prisma` + migration `20260614120000_add_refresh_token_replaced_by_hash`) distinguishes a benign just-rotated token from a genuinely reused/logged-out one; `apps/api/src/auth/auth.service.ts` `refresh()` now honours a replay within `JWT_REFRESH_GRACE_SECONDS` (default 15s) instead of revoking, while reuse outside the window still revokes the family. Tests updated in `apps/api/test/e2e/auth.e2e-spec.ts` (16/16 green).

---

## Dependencies & Execution Order

### Phase Dependencies

| Phase | Depends On | Notes |
|---|---|---|
| Phase 1 (Setup) | None | Start immediately |
| Phase 2 (Foundational) | Phase 1 | T004 migration blocks T005/T006/T007 |
| Phase 3 (US1 — M8 Core) | Phase 2 | First user story; implements the MVP dashboard |
| Phase 4 (US2 — Action Items) | Phase 2 + 009-A B1 | API independent of US1; frontend T028 extends T019 |
| Phase 5 (US3 — Follow-ups) | Phase 2 | API fully independent; frontend T036 extends T019 |
| Phase 6 (US4 — Birthdays) | T004 + Phase 2 | API fully independent; frontend T044 extends T019 |
| Phase 7 (Polish) | All user stories | T045–T047 can parallel Phase 6; T048 needs T019 + T028 + T036 + T044 |
| Phase 8 (Gates) | Phase 7 | T049 → T050 → T051 → T052 sequential |

### Parallel Opportunities

```bash
# Phase 1 — all three fully parallel:
T001  # Scaffold DashboardModule
T002  # Create packages/shared/src/schemas/dashboard.ts
T003  # Create apps/web/src/features/dashboard/ tree

# Phase 2 — T005/T006/T007 parallel after T004 migration applies:
T004  # Migration (run first)
T005  # patientSchema update         [P with T006, T007]
T006  # PatientForm dateOfBirth      [P with T005, T007]
T007  # Register DashboardModule     [P with T005, T006]

# Phase 3 — util tests and frontend components fully parallel:
T009  # mergeActivityFeed tests      [P — write alongside T008]
T015  # React Query hooks            [P with T010–T013 once T002 done]
T016  # MetricsWidget                [P with T017, T018]
T017  # AgendaWidget                 [P with T016, T018]
T018  # ActivityWidget               [P with T016, T017]

# Phase 7 — Toast components parallel:
T045  # ToastProvider
T046  # Toast component              [P with T045]
T047  # Wire ToastProvider           [after T045/T046]
```

---

## Summary

| Phase | Task Range | Story | Count | Key Parallels |
|---|---|---|---|---|
| 1 — Setup | T001–T003 | — | 3 | T001, T002, T003 |
| 2 — Foundational | T004–T007 | — | 4 | T005, T006, T007 after T004 |
| 3 — US1 (M8 Core) | T008–T020 | US1 | 13 | T009, T015, T016–T018 |
| 4 — US2 (Action Items) | T021–T028 | US2 | 8 | T022, T026 |
| 5 — US3 (Follow-ups) | T029–T036 | US3 | 8 | T030, T034 |
| 6 — US4 (Birthdays) | T037–T044 | US4 | 8 | T038, T042 |
| 7 — Polish | T045–T048 | — | 4 | T045, T046 |
| 8 — Gates | T049–T052 | — | 4 | Sequential only |

**Total**: 52 tasks · 18 parallelizable · 4 mandatory sequential gates

### MVP Scope (US1 only)

1. Complete Phase 1 + Phase 2.
2. Complete Phase 3 (US1).
3. **STOP and VALIDATE**: `/dashboard` renders three working widgets; M8 E2E tests green.
4. Smoke: `pnpm turbo run typecheck` + `pnpm turbo run build`.
