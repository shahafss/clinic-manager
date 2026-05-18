---
description: 'Task list for Clinic Management Platform implementation'
---

# Tasks: Clinic Management Platform

**Input**: Design documents from `/specs/001-clinic-management-platform/`

**Prerequisites**: plan.md, spec.md, data-model.md, contracts/, research.md, quickstart.md

**Tests**: MANDATORY. Per the project constitution (Principle V — Test-Backed Delivery), no
feature is complete without tests. Every utility ships Jest unit tests, every API endpoint
ships a Supertest E2E spec proving the five required assertions, and every user flow ships a
Cypress spec. Test tasks below are not optional.

**Organization**: Tasks follow the milestone plan in the repository root `plan.md`. M0, M1,
and M3 are complete. **M2 (Public Marketing Site) is intentionally deferred** at the user's
request. Work proceeds to **M4 (Treatment Types & Calendar Foundation)**, which is the fully
detailed, immediately executable phase below. M5–M10 follow as a dependency-ordered roadmap.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependency on an incomplete task)
- **[Story]**: User story the task serves (US1 = Schedule & Manage Appointments, etc.)
- Every task names an exact file path

## Milestone ↔ User Story map

| Milestone                                    | Spec user story                    | Status      |
| -------------------------------------------- | ---------------------------------- | ----------- |
| M0 Bootstrap                                 | (infrastructure)                   | ✅ complete |
| M1 Auth, Tenancy, User & Clinic              | US5 (account access), foundational | ✅ complete |
| M2 Public Marketing Site                     | US5 (marketing)                    | ⏸ DEFERRED  |
| M3 Patient Mini-CRM                          | US2                                | ✅ complete |
| **M4 Treatment Types & Calendar Foundation** | **US1 (foundation)**               | ✅ complete |
| M5 Appointment CRUD + Recurrence + Status    | US1                                | roadmap     |
| M6 SOAP Notes & Attachments                  | US2 (clinical notes)               | roadmap     |
| M7 Notifications: Reminders                  | US3                                | roadmap     |
| M8 Invoicing Integration                     | US4                                | roadmap     |
| M9 System Admin Surface                      | US6                                | roadmap     |
| M10 Hardening & Launch Prep                  | cross-cutting                      | roadmap     |

---

## Phase 1: Setup (Milestone 0 — Bootstrap) ✅ COMPLETE

- [x] T001 Monorepo scaffolding — pnpm workspaces + Turborepo, `apps/web`, `apps/api`, `packages/{db,shared,utils,ui,config}`
- [x] T002 Shared tooling in `packages/config` — `tsconfig.base.json` (strict, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`), ESLint, Prettier, Jest preset
- [x] T003 Testing stack wired — Jest, Supertest + testcontainers, Cypress; `docker-compose.yml` (Postgres 16 + Mailpit); test-only `POST /test/reset-and-seed` route

---

## Phase 2: Foundational (Milestone 1 — Auth, Tenancy, User & Clinic) ✅ COMPLETE

**⚠️ These are blocking prerequisites for every user story. All complete.**

- [x] T004 Prisma `Clinic`, `User`, `RefreshToken` models + migration in `packages/db/prisma/schema.prisma`
- [x] T005 `AuthModule` in `apps/api/src/auth/` — bcrypt (cost 12), JWT access (15 min), rotating refresh token, `JwtAuthGuard`, `RolesGuard`
- [x] T006 Atomic signup creating a `Clinic` + first `PRACTITIONER` `User` in `apps/api/src/auth/`
- [x] T007 Request-scoped `TenantContext` + Prisma extension auto-injecting `clinicId` in `apps/api/src/common/tenant/`
- [x] T008 Next.js auth pages (`/login`, `/signup`, `/forgot-password`) + `apps/web/middleware.ts` redirect for `/dashboard/*`

**Checkpoint**: Authentication, multi-tenancy, and the tenant-scoped Prisma client are
operational — user-story work can proceed.

---

## Phase 3: Milestone 3 — Patient Mini-CRM (User Story 2, Priority P2) ✅ COMPLETE

**Goal**: A searchable patient directory, patient profiles with personal details, and file
attachments. Covered FR-015, FR-017, FR-018, FR-021, FR-022, FR-023.

**Independent Test**: As an authenticated practitioner, create several patients, search the
directory by partial name and by phone, open a profile, edit it, upload a file attachment,
and soft-delete a patient — confirming the deleted patient leaves the directory and a
re-fetch returns 404.

- [x] T009 [US2] MinIO (S3-compatible) service added to `docker-compose.yml`; object-storage env vars documented in `.env.example`
- [x] T010 [US2] Object-storage env vars validated in the `@nestjs/config` schema in `apps/api/src/config/`
- [x] T011 [US2] Unit tests for `normalizeE164` in `packages/utils/src/phone/normalizeE164.test.ts`
- [x] T012 [US2] API E2E spec `apps/api/test/e2e/patients/patients.e2e-spec.ts` — five required assertions
- [x] T013 [US2] Cypress spec `apps/web/cypress/e2e/patients-crud.cy.ts`
- [x] T014 [US2] Pure `normalizeE164` function in `packages/utils/src/phone/normalizeE164.ts`
- [x] T015 [US2] Patient Zod schemas in `packages/shared/src/schemas/patient.ts`
- [x] T016 [US2] Attachment Zod schemas in `packages/shared/src/schemas/attachment.ts`
- [x] T017 [US2] `Patient` and `Attachment` Prisma models in `packages/db/prisma/schema.prisma`
- [x] T018 [US2] Prisma migration applied; `Patient`/`Attachment` added to `packages/db/prisma/seed.ts`
- [x] T019 [US2] Tenant Prisma extension extended for `Patient`/`Attachment` in `apps/api/src/common/tenant/`
- [x] T020 [US2] `StorageService` in `apps/api/src/common/storage/storage.service.ts`
- [x] T021 [US2] `PatientService` in `apps/api/src/patients/patient.service.ts`
- [x] T022 [US2] Patient + attachment DTOs in `apps/api/src/patients/dto/`
- [x] T023 [US2] `PatientController` in `apps/api/src/patients/patient.controller.ts`
- [x] T024 [US2] Attachment endpoints in the patient controller/service
- [x] T025 [US2] `PatientModule` in `apps/api/src/patients/patient.module.ts`; registered in `app.module.ts`
- [x] T026 [US2] React Query patient hooks in `apps/web/src/features/patients/api/usePatients.ts`
- [x] T027 [US2] `PatientTable` component + module CSS in `apps/web/src/features/patients/components/PatientTable/`
- [x] T028 [US2] `PatientSearch` component + module CSS in `apps/web/src/features/patients/components/PatientSearch/`
- [x] T029 [US2] `PatientForm` component + module CSS in `apps/web/src/features/patients/components/PatientForm/`
- [x] T030 [US2] `PatientProfile` component + module CSS in `apps/web/src/features/patients/components/PatientProfile/`
- [x] T031 [US2] `AttachmentUploader` component + module CSS in `apps/web/src/features/patients/components/AttachmentUploader/`
- [x] T032 [US2] `/dashboard/patients` route in `apps/web/src/app/(dashboard)/patients/page.tsx`
- [x] T033 [US2] `/dashboard/patients/[id]` route in `apps/web/src/app/(dashboard)/patients/[id]/page.tsx`
- [x] T034 [US2] Design-token / CSS-Modules audit of all M3 components
- [x] T035 [US2] `pnpm turbo run typecheck` — zero errors, no `any`, no casts
- [x] T036 [US2] `pnpm --filter api test:e2e` — `patients.e2e-spec.ts` green; api coverage ≥ 75%
- [x] T037 [US2] `pnpm turbo run test` — `normalizeE164` tests green; `packages/utils` coverage ≥ 80%
- [x] T038 [US2] `pnpm --filter web test:e2e` — `patients-crud.cy.ts` green

**Checkpoint**: User Story 2 (Patient Mini-CRM) is independently functional and fully tested.

---

## Phase 4: Milestone 4 — Treatment Types & Calendar Foundation (User Story 1, Priority P1) ✅ COMPLETE

**Goal**: Deliver `TreatmentType` CRUD (name, default duration, color hex, optional default
price) seeded on clinic signup, plus the FullCalendar weekly/daily read-only calendar
foundation rendering color-coded mock blocks at correct `Asia/Jerusalem` local times. This
phase lays the US1 foundation; M5 completes US1 with live appointment CRUD. Covers FR-012,
FR-013, FR-014.

**Independent Test**: As an authenticated practitioner, create, edit, and deactivate
treatment types (confirming a duplicate name within the clinic is rejected), then load
`/dashboard/calendar` and confirm the weekly and daily views render the correct number of
color-coded mock blocks at the correct local times — including blocks that straddle an
`Asia/Jerusalem` DST boundary.

**Depends on**: M1 (auth, tenancy). **Blocks**: M5 (appointments), M8 (treatment-type pricing).

### Constitution enforcement (applies to every task in this phase)

- **Principle II — Separation of Concerns**: ALL date/timezone math lives in
  `packages/utils/src/date`; no `new Date()` math, no DST logic, no formatting inline in the
  calendar component, the page, the controller, or the service. Verified by ESLint
  `no-restricted-syntax` / `boundaries`.
- **Principle III — SOLID & Simplicity**: one `TreatmentTypeModule`; controller → service →
  Prisma layering; no speculative abstractions; `const` by default.
- **Principle IV — Type Safety**: no `any`, no type casting; all DTO/contract types are
  inferred from Zod schemas in `packages/shared` via `z.infer`.
- **Principle V — Test-Backed Delivery**: date-utils unit tests (utils ≥ 80%), Supertest E2E
  with the five required assertions (api ≥ 75%), and a Cypress flow spec — written FIRST.
- **Principle VI — Multi-Tenant Isolation**: every `TreatmentType` query is `clinicId`-scoped
  via `TenantContext`; a cross-tenant probe test is mandatory.
- **Principle VII — Component & Styling Discipline**: Server Components by default,
  `"use client"` only where FullCalendar state/DOM events require it; one component per
  `.tsx` file; co-located `*.module.css`; CSS Modules only — FullCalendar's appearance is
  overridden through a CSS Module and `tokens.css` variables, never inline styles or
  CSS-in-JS.

### Story setup

- [x] T039 [US1] Install FullCalendar in `apps/web` — run `pnpm --filter web add @fullcalendar/react @fullcalendar/core @fullcalendar/timegrid @fullcalendar/interaction`; confirm the four packages appear under `dependencies` in `apps/web/package.json`
- [x] T040 [P] [US1] Ensure the `date-fns-tz` dependency is declared in `packages/utils/package.json` (add via `pnpm --filter @clinic/utils add date-fns-tz` if missing) — it backs all `packages/utils/src/date` timezone math

### Tests for User Story 1 — M4 scope (REQUIRED — Constitution Principle V) ⚠️

> **NOTE: Write these tests FIRST and ensure they FAIL before implementing T044–T062.**

- [x] T041 [P] [US1] Unit tests for the date/timezone utilities in `packages/utils/src/date/timezone.test.ts` — exhaustive cases: `Asia/Jerusalem` ⇄ UTC round-trip, the spring-forward DST gap (clock jumps 02:00→03:00), the fall-back DST overlap (01:00–02:00 occurs twice), a session straddling a DST boundary, and non-DST control dates; assert ≥ 80% line/branch coverage of the module
- [x] T042 [P] [US1] API E2E spec `apps/api/test/e2e/treatment-types/treatment-types.e2e-spec.ts` proving all five required assertions — (1) auth guard: no/invalid token → 401 on every route; (2) tenant isolation: clinic A gets 404 for clinic B's treatment type on `GET/:id`, `PATCH/:id`, `DELETE/:id`; (3) DTO validation: invalid `colorHex`, non-positive `defaultDurationMin`, negative `defaultPriceCents`, missing `name` → 400 with the Zod error shape; (4) happy path: full CRUD round-trip `POST → GET list → GET/:id → PATCH → DELETE`; (5) edge cases: duplicate `name` within a clinic → 409, `DELETE` sets `isActive = false` (not a hard delete) and the row still returns via `GET /treatment-types?includeInactive=true`
- [x] T043 [P] [US1] Cypress spec `apps/web/cypress/e2e/calendar-renders.cy.ts` — loads `/dashboard/calendar` with seeded/mock data, switches between the weekly and daily views, and asserts visible outcomes only: the expected number of event blocks render, each block's background color matches its treatment type's `colorHex`, and each block sits at its designated start/end time; no snapshot assertions

### Pure logic — `packages/utils` (Principle II)

- [x] T044 [US1] Implement the date/timezone utilities in `packages/utils/src/date/timezone.ts` and export them from `packages/utils/src/date/index.ts` — pure, deterministic functions (current time always passed in as a parameter, no `Date.now()` inside): `utcToZoned(utcDate, timeZone)`, `zonedToUtc(zonedDate, timeZone)`, and a DST-aware helper for the local offset of a given instant; correctly handle the `Asia/Jerusalem` spring-forward gap and fall-back overlap via `date-fns-tz`; makes T041 pass

### Shared contracts — `packages/shared` (Principle IV)

- [x] T045 [P] [US1] TreatmentType Zod schemas in `packages/shared/src/schemas/treatment-type.ts` — `createTreatmentTypeSchema` (`name` non-empty, `defaultDurationMin` positive int, `colorHex` matching a `#RRGGBB` hex regex, `defaultPriceCents` optional non-negative int), `updateTreatmentTypeSchema` (partial + `isActive`), `treatmentTypeQuerySchema` (`includeInactive` boolean default `false`), `treatmentTypeResponseSchema`; export inferred types via `z.infer`; re-export from `packages/shared/src/schemas/index.ts` — no hand-written interfaces, no `any`

### Data layer — `packages/db` (Principle VI)

- [x] T046 [US1] Add the `TreatmentType` model to `packages/db/prisma/schema.prisma` — fields `id` (cuid PK), `clinicId` (FK → `Clinic`), `name`, `defaultDurationMin` (`Int`), `colorHex` (`String`), `defaultPriceCents` (`Int?`), `isActive` (`Boolean @default(true)`), `createdAt`, `updatedAt`; `@@unique([clinicId, name])` and `@@index([clinicId, isActive])`; add the `treatmentTypes` relation to the `Clinic` model
- [x] T047 [US1] Create and apply the migration via `pnpm --filter @clinic/db prisma migrate dev`, and add the three default treatment types ("General consultation", "Cosmetic", "Pain relief") to the demo clinic in `packages/db/prisma/seed.ts`
- [x] T048 [US1] Extend the tenant Prisma extension in `apps/api/src/common/tenant/` so `TreatmentType` reads/writes are auto-scoped to `clinicId` from `TenantContext` (consistent with the existing `Patient`/`Attachment` scoping)
- [x] T049 [US1] Seed the three default treatment types ("General consultation", "Cosmetic", "Pain relief") inside the atomic clinic-signup transaction in `apps/api/src/auth/` so every new clinic starts with usable treatment types

### API — `apps/api/src/treatment-types` (Principles II, III, VI)

- [x] T050 [US1] `TreatmentTypeService` in `apps/api/src/treatment-types/treatment-type.service.ts` — `list(includeInactive)`, `getById`, `create` (duplicate `name` within the clinic → `ConflictException` 409), `update` (name-collision → 409), `deactivate` (sets `isActive = false`, never hard-deletes); reads `clinicId` from `TenantContext`; no inline validation logic beyond delegating to the DTO/schema
- [x] T051 [P] [US1] TreatmentType DTOs via `createZodDto` from the `packages/shared` schemas (T045) in `apps/api/src/treatment-types/dto/` — `create`, `update`, and `query` DTOs; no hand-written interfaces
- [x] T052 [US1] `TreatmentTypeController` in `apps/api/src/treatment-types/treatment-type.controller.ts` — implements the routes in `contracts/treatment-types.md` (`GET /treatment-types`, `GET /treatment-types/:id`, `POST /treatment-types`, `PATCH /treatment-types/:id`, `DELETE /treatment-types/:id`); routing, DTO binding, and Swagger decorators ONLY — all logic delegated to `TreatmentTypeService`
- [x] T053 [US1] `TreatmentTypeModule` in `apps/api/src/treatment-types/treatment-type.module.ts`; register it in `apps/api/src/app.module.ts`

### Frontend — `apps/web` (Principle VII)

- [x] T054 [US1] React Query treatment-type hooks (list with `includeInactive`, get-by-id, create, update, deactivate) in `apps/web/src/features/calendar/api/useTreatmentTypes.ts` — server state via React Query, NO `useEffect` data fetching
- [x] T055 [P] [US1] Add calendar design tokens (event-block radius/padding, grid line color, slot height, weekday header color) as CSS custom properties to `apps/web/src/styles/tokens.css` so the calendar can be styled without hard-coded values
- [x] T056 [US1] `CalendarView` client component (`"use client"`) wrapping FullCalendar with the `timeGrid` and `interaction` plugins, `timeGridWeek` + `timeGridDay` views, and `timeZone="Asia/Jerusalem"`; accepts events as props (mock data in M4) — co-located `CalendarView.module.css` in `apps/web/src/features/calendar/components/CalendarView/`; FullCalendar appearance overridden via the CSS Module + `tokens.css` only
- [x] T057 [P] [US1] `CalendarEventBlock` component rendering a single color-coded block (background from the treatment type's `colorHex`, a status tag label) + `CalendarEventBlock.module.css` in `apps/web/src/features/calendar/components/CalendarEventBlock/` — one component per file
- [x] T058 [P] [US1] `TreatmentTypeForm` client component (React Hook Form + Zod resolver importing the T045 `packages/shared` schema) + `TreatmentTypeForm.module.css` in `apps/web/src/features/calendar/components/TreatmentTypeForm/`
- [x] T059 [P] [US1] `TreatmentTypeList` component (lists active/inactive treatment types with their color swatch and duration) + `TreatmentTypeList.module.css` in `apps/web/src/features/calendar/components/TreatmentTypeList/`
- [x] T060 [US1] `/dashboard/calendar` route — Server Component shell composing `CalendarView` with M4 mock event data in `apps/web/src/app/(dashboard)/calendar/page.tsx`
- [x] T061 [US1] `/dashboard/treatment-types` route — Server Component composing `TreatmentTypeList` + `TreatmentTypeForm` in `apps/web/src/app/(dashboard)/treatment-types/page.tsx`
- [x] T062 [P] [US1] Audit all M4 components: confirm every color/spacing/radius value references a `var(--…)` token from `apps/web/src/styles/tokens.css`, no hard-coded hex or px, no inline `style` literals, no CSS-in-JS imports, exactly one component per `.tsx` file, and `"use client"` only on `CalendarView`/`TreatmentTypeForm`

### Verification (Principle V — milestone Definition of Done)

- [x] T063 [US1] Run `pnpm turbo run typecheck` — zero errors; confirm no `any` and no type casts were introduced
- [x] T064 [US1] Run `pnpm --filter api test:e2e` — `treatment-types.e2e-spec.ts` green; `apps/api` controllers/services coverage ≥ 75%
- [x] T065 [US1] Run `pnpm turbo run test` — the `packages/utils/src/date` timezone unit tests green; `packages/utils` coverage ≥ 80%
- [x] T066 [US1] Run `pnpm --filter web test:e2e` — `calendar-renders.cy.ts` green

**Checkpoint**: Treatment Types CRUD works end to end and the calendar foundation renders
color-coded blocks at correct local times. M5 can now build live appointments on this base.

---

## Roadmap: Milestones M5–M10 (dependency-ordered)

These phases follow M4. Each is summarized with its goal and independent test; run
`/speckit-tasks` again (or expand this file) when a milestone becomes active to generate its
detailed, executable checklist. M5's detailed tasks will begin at **T067**. Every milestone
inherits the same Constitution enforcement block as M4.

### Phase 5: Milestone 5 — Appointment CRUD + Recurrence + Status (US1)

- **Goal**: `Appointment` + `RecurrenceRule` models; New Appointment modal with nested
  Create-New-Patient; drag-and-drop reschedule/resize on the M4 calendar; RRULE recurrence;
  status state machine via a pure reducer in `packages/utils`. Covers FR-008–FR-011, FR-016.
- **Independent Test**: Run PRD Flow #1 and Flow #3 — create a patient inline and book an
  appointment; book against an existing patient with treatment-type auto-fill.
- **Depends on**: M3 (patients), M4 (treatment types, calendar).
- **Key tests**: unit (status-transition reducer, `expandRRule`, conflict overlap);
  `appointments.e2e-spec.ts` (double-booking → 409, recurrence, illegal transitions);
  `new-patient-and-appointment.cy.ts`, `existing-patient-appointment.cy.ts`.

### Phase 6: Milestone 6 — SOAP Notes & Attachments (US2 — clinical notes)

- **Goal**: `SoapNote` model (one optional per appointment, many per patient); patient
  profile gains appointment history + an Add SOAP Note form. Covers FR-019, FR-020.
- **Independent Test**: From a patient profile, add a SOAP note and confirm it persists and
  renders; appointment history lists the patient's past appointments.
- **Depends on**: M3 (patients), M5 (appointments).
- **Key tests**: unit (`validateSoap`); `soap-notes.e2e-spec.ts` (one-per-appointment
  enforced, cross-clinic rejection); `soap-note-form.cy.ts`.

### Phase 7: Milestone 7 — Notifications: Reminders (US3)

- **Goal**: Transport-agnostic `NotificationService` + `TwilioWhatsAppProvider`; daily
  reminder cron; inbound webhook with signature verification and idempotency; confirmation
  replies transition appointments to `CONFIRMED`. Covers FR-024–FR-029.
- **Independent Test**: Run PRD Flow #4 — seed an appointment, run the reminder cycle, post
  a captured confirmation webhook, and confirm the calendar block flips to confirmed.
- **Depends on**: M5 (appointments).
- **Key tests**: unit (confirm-pattern matcher, signature verifier);
  `notifications.e2e-spec.ts`, `webhooks-twilio.e2e-spec.ts` (idempotency, signature
  failure → 403); `whatsapp-confirm.cy.ts`.

### Phase 8: Milestone 8 — Invoicing Integration (US4)

- **Goal**: `Invoice` + `InvoiceConfig` models; `IInvoiceProvider` adapter with
  `MorningInvoiceProvider`; Generate Receipt from appointment or patient profile; API keys
  encrypted at rest. Covers FR-030–FR-034, FR-037.
- **Independent Test**: Run PRD Flow #2 — treat a patient, write a SOAP note, generate a
  receipt, and confirm the receipt link opens.
- **Depends on**: M5 (appointments), M4 (treatment-type pricing).
- **Key tests**: unit (AES-256-GCM round-trip, `formatILS`); `invoices.e2e-spec.ts`
  (provider timeout → 502, 4xx → 422, tenant probe); `daily-routine.cy.ts`.

### Phase 9: Milestone 9 — System Admin Surface (US6)

- **Goal**: Internal `/admin` area for `SYSTEM_ADMIN` — read-only clinics list, MAU, recent
  webhook errors, failed reminder jobs; role guard + IP allowlist. Covers FR-035, FR-036.
- **Independent Test**: Log in as a System Admin and view the clinics list; confirm a
  `PRACTITIONER` token receives 403 on every `/admin/*` route.
- **Depends on**: M1 (roles). **Best after**: M7 (webhook error data exists).
- **Key tests**: `admin.e2e-spec.ts` (role guard, IP allowlist); `admin-surface.cy.ts`.

### Phase 10: Milestone 10 — Hardening & Launch Prep (cross-cutting)

- **Goal**: Observability (pino, Sentry, `/healthz` + `/readyz`); rate limiting on auth +
  webhook routes; final CI coverage gates; backup + outage runbooks; production deploy.
- **Independent Test**: The full pre-launch gate in `quickstart.md` passes; all four PRD
  Cypress specs green in CI on `main`.
- **Depends on**: M3–M9.

### Deferred: Milestone 2 — Public Marketing Site (US5)

- **Status**: ⏸ DEFERRED at the user's request. Scope: App Router static pages (`/`,
  `/pricing`, `/features`, `/contact`, legal), SEO metadata, `marketing.cy.ts`. No new API
  endpoints. To be scheduled later by re-running `/speckit-tasks`.

---

## Dependencies & Execution Order

### Phase dependencies

- **Phase 1 Setup (M0)** — ✅ complete.
- **Phase 2 Foundational (M1)** — ✅ complete; unblocked all user stories.
- **Phase 3 (M3)** — ✅ complete; depended only on M1.
- **Phase 4 (M4)** — ✅ complete; depended only on M1. **No dependency on the deferred M2 or on M3.**
- **M5** depends on M3 + M4; **M6** depends on M3 + M5; **M7** depends on M5;
  **M8** depends on M4 + M5; **M9** depends on M1 (best after M7); **M10** depends on M3–M9.

### Within Milestone 4

- Tests (T041–T043) are written FIRST and must FAIL before implementation.
- Story setup (T039–T040) → tests (T041–T043) → pure logic (T044) → shared schema (T045) →
  data layer (T046–T049) → API (T050–T053) → frontend (T054–T062) → verification (T063–T066).
- T044 (date utils) depends on T040 (`date-fns-tz` available) and makes T041 pass.
- T048 (tenant extension) and T049 (signup seeding) depend on T046 (model exists); T049 also
  depends on T047 (migration applied).
- T050 (service) depends on T045 (schemas) and T048 (tenant scoping).
- T052 (controller) depends on T050 (service) and T051 (DTOs); T053 (module) depends on T052.
- React Query hooks (T054) and the treatment-type management route (T061) depend on the API
  (T052–T053) being available.
- `CalendarView` (T056) depends only on T039 (FullCalendar installed) — it renders M4 mock
  data and does NOT depend on the API; this keeps the calendar foundation independently
  testable via `calendar-renders.cy.ts`.

## Parallel Execution Examples

### Milestone 4 — tests (after T039–T040)

```text
T041  Date/timezone unit tests   — packages/utils/src/date/timezone.test.ts
T042  API E2E treatment-types    — apps/api/test/e2e/treatment-types/treatment-types.e2e-spec.ts
T043  Cypress calendar-renders   — apps/web/cypress/e2e/calendar-renders.cy.ts
```

### Milestone 4 — frontend components (after the API and CalendarView exist)

```text
T057  CalendarEventBlock component + module.css
T058  TreatmentTypeForm component + module.css
T059  TreatmentTypeList component + module.css
```

## Implementation Strategy

### Current focus — Milestone 4 (next increment)

1. M0, M1, and M3 are done — auth, tenancy, the tenant-scoped Prisma client, and the patient
   mini-CRM all exist.
2. Complete Phase 4 (T039–T066) to ship Treatment Types CRUD and the calendar foundation.
3. **Stop and validate**: run the M4 Independent Test and the four verification tasks
   (T063–T066); confirm the coverage gates.
4. Demo: a practitioner can manage treatment types and see a color-coded weekly/daily
   calendar with correct `Asia/Jerusalem` times.

### Incremental delivery after M4

M4 → M5 → M6 → M7 → M8 → M9 → M10, each a shippable vertical slice. M2 (marketing site) is
slotted back in whenever the user chooses — it has no code dependency on M3+.

## Notes

- `[P]` tasks touch different files and have no dependency on an incomplete task.
- `[US1]` maps tasks to spec User Story 1 (Schedule & Manage Appointments) — M4 builds its
  treatment-type and calendar foundation; M5 completes the story.
- Constitution Principle V makes tests mandatory — write them first and confirm they fail.
- A milestone is not "done" until typecheck, all three test layers, and the coverage gates
  (`packages/utils` ≥ 80%, `apps/api` controllers/services ≥ 75%) pass.
- Commit after each task or logical group (Conventional Commits).
