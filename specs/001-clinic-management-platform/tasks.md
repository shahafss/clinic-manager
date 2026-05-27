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

**Organization**: Tasks follow the milestone plan in the repository root
`plan.md`. M0, M1, M3, M4, M5, M2, M6, and M6.1 are all complete — including
**M2 (Homepage & Landing Experience)**, the public pastel homepage and global
auth-aware `SiteHeader` detailed in Phase 6 (T094–T118); **M6 (SOAP Notes,
Patient Profile & UX / Routing Refactor)** in Phase 7 (T119–T156, architecturally
specified in [`m6-design.md`](./m6-design.md)); and **M6.1 (Secure Medical
Attachment Viewer)** in Phase 7.1 (T157–T180, design in
[`m6.1-design.md`](./m6.1-design.md)).

**M7 (Internationalization & RTL Infrastructure) is complete** ✅ —
detailed in Phase 7.2 (T181–T213) and architecturally specified in
[`plan.md`](./plan.md) "Addendum: Milestone 7 — Internationalization (i18n) &
RTL Infrastructure" (inserted 2026-05-25 late afternoon, ahead of the
previously-planned Clinic Dashboard, which moves to M8).

**M7.5 (Design System Foundation & UI Polish)** is detailed in Phase 7.3
(T214–T242) and architecturally specified in [`plan.md`](./plan.md) "Addendum:
Milestone 7.5 — Design System Foundation & UI Polish (inserted 2026-05-26)".
It refreshes the marketing surface + global `SiteHeader` to the final visual
language derived from the designer prototype in
`apps/web/_temp_design/{prototype.jsx,prototype.css}` and introduces a
reusable `FadeInOnScroll` primitive — every M8+ surface inherits these tokens
and motion conventions.

**M8 (Clinic Dashboard, was M7 before the 2026-05-25 late-afternoon
renumbering)** is detailed in Phase 7.4 (T243–T271) and architecturally
specified in [`plan.md`](./plan.md) "Addendum: Milestone 8 — Clinic Dashboard"
(its task IDs shifted twice — first from T181..T209 to T214..T242 to make
room for M7's T181..T213, then a further +29 to T243..T271 to make room for
M7.5's T214..T242 design-system block). M9–M12 follow as a dependency-ordered
roadmap.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependency on an incomplete task)
- **[Story]**: User story the task serves (US1 = Schedule & Manage Appointments, etc.)
- Every task names an exact file path

## Milestone ↔ User Story map

| Milestone                                              | Spec user story                    | Status      |
| ------------------------------------------------------ | ---------------------------------- | ----------- |
| M0 Bootstrap                                           | (infrastructure)                   | ✅ complete |
| M1 Auth, Tenancy, User & Clinic                        | US5 (account access), foundational | ✅ complete |
| M2 Homepage & Landing Experience                       | US5 (marketing)                    | ✅ complete |
| M3 Patient Mini-CRM                                    | US2                                | ✅ complete |
| M4 Treatment Types & Calendar Foundation               | US1 (foundation)                   | ✅ complete |
| M5 Appointment Lifecycle & Booking Engine              | US1 (completes)                    | ✅ complete |
| M6 SOAP Notes, Patient Profile & UX / Routing Refactor | US2 (clinical notes) + UX          | ✅ complete |
| M6.1 Secure Medical Attachment Viewer (PHI)            | US2 (FR-038–FR-041, SC-010)        | ✅ complete |
| M7 i18n & RTL Infrastructure (inserted 2026-05-25 PM)  | foundation for all UI surfaces     | ✅ complete |
| M8 Clinic Dashboard (was M7)                           | landing surface for US1+US2+US5    | roadmap     |
| M9 Notifications: Reminders (was M8 / orig M7)         | US3                                | roadmap     |
| M10 Invoicing Integration (was M9 / orig M8)           | US4                                | roadmap     |
| M11 System Admin Surface (was M10 / orig M9)           | US6                                | roadmap     |
| M12 Hardening & Launch Prep (was M11 / orig M10)       | cross-cutting                      | roadmap     |

---

## Architecture Convention — SPA inside Next.js

Adopted 2026-05-22; governs **all upcoming authenticated features (M6–M12)**.
See `CLAUDE.md` §3 and constitution Principle VII (v1.2.0).

- **Public marketing pages** (the `(marketing)` route group) stay Server
  Components for SEO and initial-load speed.
- **All authenticated dashboard work** — routes, layouts, and components under
  `/dashboard` and in authenticated `features/*` — defaults to Client
  Components (`"use client"`). Each dashboard `page.tsx` is a thin Server
  Component shell that owns only `metadata`/route segment config and renders a
  single `*PageClient` Client Component.
- **Dashboard data fetching is React Query ONLY**, client-side against the
  NestJS API. No Server Component data fetching and no Server Actions in the
  dashboard.

Every new M6–M12 frontend task MUST follow this pattern; task descriptions in
those phases assume it without restating it. (Completed milestones M1–M5 are
left as-is as a historical record (the M7 i18n refactor in Phase 7.2 brings
their components into the translation-key model and the CSS-logical-properties
layout discipline); M3/M5 dashboard pages were migrated to this
pattern when the convention was adopted.)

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

**Depends on**: M1 (auth, tenancy). **Blocks**: M5 (appointments), M10 (treatment-type pricing — was M9 before the 2026-05-25 late-afternoon i18n insertion, originally M8).

- [x] T039 [US1] Install FullCalendar in `apps/web` — `@fullcalendar/react @fullcalendar/core @fullcalendar/timegrid @fullcalendar/interaction`
- [x] T040 [P] [US1] Ensure the `date-fns-tz` dependency is declared in `packages/utils/package.json`
- [x] T041 [P] [US1] Unit tests for the date/timezone utilities in `packages/utils/src/date/timezone.test.ts`
- [x] T042 [P] [US1] API E2E spec `apps/api/test/e2e/treatment-types/treatment-types.e2e-spec.ts`
- [x] T043 [P] [US1] Cypress spec `apps/web/cypress/e2e/calendar-renders.cy.ts`
- [x] T044 [US1] Date/timezone utilities in `packages/utils/src/date/timezone.ts`
- [x] T045 [P] [US1] TreatmentType Zod schemas in `packages/shared/src/schemas/treatment-type.ts`
- [x] T046 [US1] `TreatmentType` model in `packages/db/prisma/schema.prisma`
- [x] T047 [US1] Migration applied; default treatment types added to `packages/db/prisma/seed.ts`
- [x] T048 [US1] Tenant Prisma extension extended for `TreatmentType` in `apps/api/src/common/tenant/`
- [x] T049 [US1] Default treatment types seeded in the atomic signup transaction in `apps/api/src/auth/`
- [x] T050 [US1] `TreatmentTypeService` in `apps/api/src/treatment-types/treatment-type.service.ts`
- [x] T051 [P] [US1] TreatmentType DTOs in `apps/api/src/treatment-types/dto/`
- [x] T052 [US1] `TreatmentTypeController` in `apps/api/src/treatment-types/treatment-type.controller.ts`
- [x] T053 [US1] `TreatmentTypeModule` in `apps/api/src/treatment-types/treatment-type.module.ts`
- [x] T054 [US1] React Query treatment-type hooks in `apps/web/src/features/calendar/api/useTreatmentTypes.ts`
- [x] T055 [P] [US1] Calendar design tokens added to `apps/web/src/styles/tokens.css`
- [x] T056 [US1] `CalendarView` client component in `apps/web/src/features/calendar/components/CalendarView/`
- [x] T057 [P] [US1] `CalendarEventBlock` component in `apps/web/src/features/calendar/components/CalendarEventBlock/`
- [x] T058 [P] [US1] `TreatmentTypeForm` component in `apps/web/src/features/calendar/components/TreatmentTypeForm/`
- [x] T059 [P] [US1] `TreatmentTypeList` component in `apps/web/src/features/calendar/components/TreatmentTypeList/`
- [x] T060 [US1] `/dashboard/calendar` route in `apps/web/src/app/(dashboard)/calendar/page.tsx`
- [x] T061 [US1] `/dashboard/treatment-types` route in `apps/web/src/app/(dashboard)/treatment-types/page.tsx`
- [x] T062 [P] [US1] CSS-Modules / design-token audit of all M4 components
- [x] T063 [US1] `pnpm turbo run typecheck` — zero errors, no `any`, no casts
- [x] T064 [US1] `pnpm --filter api test:e2e` — `treatment-types.e2e-spec.ts` green; api coverage ≥ 75%
- [x] T065 [US1] `pnpm turbo run test` — date/timezone unit tests green; `packages/utils` coverage ≥ 80%
- [x] T066 [US1] `pnpm --filter web test:e2e` — `calendar-renders.cy.ts` green

**Checkpoint**: Treatment Types CRUD works end to end and the calendar foundation renders
color-coded blocks at correct local times. M5 builds live appointments on this base.

---

## Phase 5: Milestone 5 — Appointment Lifecycle & Booking Engine (User Story 1, Priority P1) ✅ COMPLETE

**Goal**: Complete User Story 1 by delivering live appointment scheduling on top of the M4
calendar foundation — the `Appointment` and `RecurrenceRule` data models, full appointment
CRUD in NestJS with `endsAt > startsAt` validation and double-booking prevention, the
appointment status state machine driven by the existing pure reducer, FullCalendar
drag-and-drop reschedule + resize wired to the API via React Query mutations, a Create/Edit
Appointment modal with patient and treatment-type selection (including inline new-patient
creation), and RRULE-based recurring appointments. Covers FR-008, FR-009, FR-010, FR-011,
FR-015, FR-016, and completes FR-013.

**Independent Test**: As an authenticated practitioner with at least one treatment type and
one patient, open `/dashboard/calendar`, create a one-off appointment through the modal
(selecting an existing patient and a treatment type), create a recurring weekly appointment,
drag one appointment to a new time slot, resize another to change its duration, transition
an appointment to `CONFIRMED`, cancel one, and attempt a double-booking — then reload and
confirm every change persisted, the double-booking was rejected with a conflict warning, and
each block shows the correct treatment-type color and status tag in both the weekly and
daily views.

**Depends on**: M3 (patients), M4 (treatment types, calendar foundation, date/timezone
utilities). **Blocks**: M6 (SOAP notes attach to appointments), M8 (dashboard agenda
reads appointments — was M7 before the 2026-05-25 late-afternoon i18n insertion),
M9 (reminders target appointments — was M8, originally M7), M10 (invoices
reference appointments — was M9, originally M8).

### Constitution enforcement (applies to every task in this phase)

- **Principle II — Separation of Concerns**: ALL scheduling math — slot-overlap/double-booking
  detection, `endsAt` derivation from duration, RRULE expansion, status-transition rules —
  lives in `packages/utils`; none of it inline in the controller, the service, the modal, or
  the calendar component. The status reducer (`packages/utils/src/appointment/statusTransitions.ts`)
  and the RRULE expander (`packages/utils/src/date/recurrence.ts`) already exist from earlier
  milestones and MUST be reused, not re-implemented.
- **Principle III — SOLID & Simplicity**: one `AppointmentModule`; controller → service →
  tenant-scoped Prisma layering; recurrence and conflict logic are plain functions, not
  speculative abstractions; `const` by default.
- **Principle IV — Type Safety**: no `any`, no type casting; every DTO/contract type is
  inferred from the Zod schemas in `packages/shared` via `z.infer`; FullCalendar event
  objects are mapped through typed adapter functions, never cast.
- **Principle V — Test-Backed Delivery**: overlap-detection unit tests (utils ≥ 80%),
  `appointments.e2e-spec.ts` with the five required assertions (api ≥ 75%), and the M5
  Cypress flows — all written FIRST and confirmed failing.
- **Principle VI — Multi-Tenant Isolation**: every `Appointment` and `RecurrenceRule` query
  is `clinicId`-scoped via `TenantContext`; double-booking detection only considers
  same-clinic appointments; a cross-tenant probe test is mandatory.
- **Principle VII — Component & Styling Discipline**: Server Components by default,
  `"use client"` only where the modal's form state or the calendar's drag handlers require
  it; one component per `.tsx` file; co-located `*.module.css`; CSS Modules only — the modal
  overlay and status tags are styled through CSS Modules + `tokens.css`, never inline styles
  or CSS-in-JS.

### Story setup

- [x] T067 [US1] Confirm the `rrule` dependency is declared in `packages/utils/package.json` (add via `pnpm --filter @clinic/utils add rrule` if missing) — it backs the existing `expandRRule` recurrence expander in `packages/utils/src/date/recurrence.ts` that M5 reuses to materialize recurring-series occurrences

### Tests for User Story 1 — M5 scope (REQUIRED — Constitution Principle V) ⚠️

> **NOTE: Write these tests FIRST and ensure they FAIL before implementing T073–T089.**

- [x] T068 [P] [US1] Unit tests for appointment overlap / double-booking detection in `packages/utils/src/appointment/overlap.test.ts` — exhaustive cases: identical ranges overlap; partial overlap at the start edge and at the end edge; one range fully contained in another; back-to-back appointments sharing an exact boundary (`endsAt === startsAt`) do NOT conflict; a candidate appointment is excluded from its own conflict set by `id` (so a reschedule does not self-conflict); `CANCELLED` and `NO_SHOW` appointments are excluded from the conflict set; assert ≥ 80% line/branch coverage of the module
- [x] T069 [P] [US1] API E2E spec `apps/api/test/e2e/appointments/appointments.e2e-spec.ts` proving all five required assertions — (1) **auth guard**: no/invalid token → 401 on every appointment route; (2) **tenant isolation**: clinic A receives 404 for clinic B's appointment on `GET /appointments/:id`, `PATCH /appointments/:id`, `POST /appointments/:id/status`, and `DELETE /appointments/:id`, and clinic B's appointments never appear in clinic A's `GET /appointments` window; (3) **DTO validation**: a payload producing `endsAt <= startsAt` → 400, missing `patientId` or `treatmentTypeId` → 400, an unknown `status` enum value → 400, all with the Zod error shape; (4) **happy path**: full round-trip `POST → GET list (windowed) → GET /:id → PATCH (reschedule) → POST /:id/status → DELETE`; (5) **edge cases**: a slot overlapping an existing same-practitioner appointment → 409 on create AND on `PATCH` reschedule, an illegal status transition (e.g. `CANCELLED → CONFIRMED`) → 409, and a recurring `POST` returns the `RecurrenceRule` plus the first materialized occurrences
- [x] T070 [P] [US1] Cypress spec `apps/web/cypress/e2e/appointment-lifecycle.cy.ts` — the full lifecycle loop: open `/dashboard/calendar`, create an appointment through the Create/Edit modal (select an existing patient and a treatment type), drag the block to a new time slot, resize it to a new duration, change its status to `CONFIRMED`, reload the page, and assert every change persisted (new time, new duration, confirmed status tag); visible outcomes only, no snapshot assertions
- [x] T071 [P] [US1] Cypress spec `apps/web/cypress/e2e/new-patient-and-appointment.cy.ts` — PRD Flow #1: from the calendar, start a new appointment, choose "Create New Patient", fill in and save the new patient inline, confirm the patient is auto-selected in the appointment form, finish booking, and confirm the color-coded block appears (covers FR-015, US1 acceptance scenario 1)
- [x] T072 [P] [US1] Cypress spec `apps/web/cypress/e2e/existing-patient-appointment.cy.ts` — PRD Flow #3: from the calendar, book an appointment for an already-existing patient, confirm the duration auto-fills from the chosen treatment type's default duration and the block renders in that treatment type's color (covers US1 acceptance scenario 2)

### Pure logic — `packages/utils` (Principle II)

- [x] T073 [US1] Implement appointment overlap / double-booking detection in `packages/utils/src/appointment/overlap.ts` and export it from `packages/utils/src/appointment/index.ts` — pure functions: `rangesOverlap(aStartsAt, aEndsAt, bStartsAt, bEndsAt)` (a shared exact boundary is treated as non-overlapping so back-to-back appointments are allowed) and `findConflictingAppointments(candidate, existing[])` (returns same-practitioner appointments whose time range overlaps the candidate, excluding the candidate's own `id` and excluding `CANCELLED`/`NO_SHOW` appointments); reuse the existing `packages/utils/src/date/range.ts` primitives rather than duplicating range math; makes T068 pass

### Shared contracts — `packages/shared` (Principle IV)

- [x] T074 [P] [US1] Appointment Zod schemas in `packages/shared/src/schemas/appointment.ts` — `appointmentStatusSchema` (`z.enum` over the five `AppointmentStatus` values `SCHEDULED | CONFIRMED | COMPLETED | CANCELLED | NO_SHOW`), `recurrenceDescriptorSchema` (RFC-5545 RRULE descriptor: frequency, interval, count/until), `createAppointmentSchema` (`patientId`, `treatmentTypeId`, `startsAt`, optional `durationMin` positive int, optional `notes`, optional `recurrence`), `updateAppointmentSchema` (partial of `startsAt`/`durationMin`/`treatmentTypeId`/`notes`/`status`) with a `.refine` enforcing the resulting `endsAt > startsAt`, `appointmentStatusUpdateSchema` (`{ status }`), `appointmentQuerySchema` (`from`, `to` ISO timestamps, optional `patientId`), and `appointmentResponseSchema`; export inferred types via `z.infer`; re-export from `packages/shared/src/schemas/index.ts` — no hand-written interfaces, no `any`

### Data layer — `packages/db` (Principle VI)

- [x] T075 [US1] Add the `AppointmentStatus` enum and the `Appointment` and `RecurrenceRule` models to `packages/db/prisma/schema.prisma` — `enum AppointmentStatus { SCHEDULED CONFIRMED COMPLETED CANCELLED NO_SHOW }`; `Appointment` fields: `id` (cuid PK), `clinicId` (FK → `Clinic`), `practitionerId` (FK → `User`), `patientId` (FK → `Patient`), `treatmentTypeId` (FK → `TreatmentType`), `startsAt` (`DateTime`), `endsAt` (`DateTime`), `status` (`AppointmentStatus @default(SCHEDULED)`), `notes` (`String?`), `recurrenceRuleId` (`String?` FK), `deletedAt` (`DateTime?` — soft delete, consistent with `Patient`), `createdAt`, `updatedAt`; `@@index([clinicId, startsAt])`, `@@index([practitionerId, startsAt])`, `@@index([patientId, startsAt])`; `RecurrenceRule` fields: `id` (cuid PK), `clinicId` (FK → `Clinic`), `rrule` (`String` — RFC-5545), `startsAt` (`DateTime`), `endsAt` (`DateTime?`), with an `appointments Appointment[]` relation; add the `appointments` / `recurrenceRules` back-relations to `Clinic`, `User`, `Patient`, and `TreatmentType`
- [x] T076 [US1] Create and apply the migration via `pnpm --filter @clinic/db prisma migrate dev`, and add a handful of sample appointments (one-off and one recurring series) for the demo clinic to `packages/db/prisma/seed.ts` so the seeded calendar is non-empty
- [x] T077 [US1] Extend the tenant + soft-delete Prisma extensions in `apps/api/src/common/tenant/` so `Appointment` and `RecurrenceRule` reads/writes are auto-scoped to `clinicId` from `TenantContext`, and soft-deleted appointments (`deletedAt` set) are excluded from default queries — consistent with the existing `Patient` row-level multi-tenancy and soft-delete scoping

### API — `apps/api/src/appointments` (Principles II, III, VI)

- [x] T078 [US1] `AppointmentService` in `apps/api/src/appointments/appointment.service.ts` — `list(from, to, patientId?)` (windowed, tenant-scoped); `getById`; `create` (derives `endsAt` from the treatment type's `defaultDurationMin` when `durationMin` is omitted; runs `findConflictingAppointments` from `packages/utils` and throws `ConflictException` 409 on a double-booking; when `recurrence` is present, persists a `RecurrenceRule`, expands it with the existing `expandRRule` from `packages/utils/src/date/recurrence.ts`, and materializes occurrences ~12 weeks ahead); `update` (drag-and-drop reschedule + resize — re-derives `endsAt`, re-runs conflict detection, honors the `scope=occurrence|series` query); `applyStatus` (delegates to the pure `statusTransitions` reducer in `packages/utils`, throws `ConflictException` 409 on an illegal transition); `cancel` (sets `status = CANCELLED`, honors `scope`); resolves `practitionerId` and `clinicId` from `TenantContext` — no inline date math or validation
- [x] T079 [P] [US1] Appointment DTOs via `createZodDto` from the `packages/shared` schemas (T074) in `apps/api/src/appointments/dto/` — `create-appointment.dto.ts`, `update-appointment.dto.ts`, `appointment-status.dto.ts`, `appointment-query.dto.ts`; no hand-written interfaces
- [x] T080 [US1] `AppointmentController` in `apps/api/src/appointments/appointment.controller.ts` — implements the routes in `contracts/appointments.md` (`GET /appointments`, `GET /appointments/:id`, `POST /appointments`, `PATCH /appointments/:id`, `POST /appointments/:id/status`, `DELETE /appointments/:id`), with the `scope` query param on `PATCH`/`DELETE`; routing, DTO binding, and Swagger decorators ONLY — all logic delegated to `AppointmentService`
- [x] T081 [US1] `AppointmentModule` in `apps/api/src/appointments/appointment.module.ts`; register it in `apps/api/src/app.module.ts`

### Frontend — `apps/web` (Principle VII)

- [x] T082 [US1] React Query appointment hooks in `apps/web/src/features/appointments/api/useAppointments.ts` — a windowed list query keyed by `from`/`to` (+ optional `patientId`), plus `create`, `update` (used by both the modal and the drag/resize handlers), `applyStatus`, and `cancel` mutations; mutations invalidate the windowed list query on success; server state via React Query only, NO `useEffect` data fetching
- [x] T083 [P] [US1] Add appointment-modal and status-tag design tokens (modal overlay backdrop, modal surface radius/shadow, and per-status tag colors for `SCHEDULED`/`CONFIRMED`/`COMPLETED`/`CANCELLED`/`NO_SHOW`) as CSS custom properties to `apps/web/src/styles/tokens.css`
- [x] T084 [US1] Wire FullCalendar drag-and-drop and resize in the `CalendarView` component at `apps/web/src/features/calendar/components/CalendarView/CalendarView.tsx` — set `editable` / `eventStartEditable` / `eventDurationEditable`, and add typed `eventDrop` and `eventResize` callbacks (passed in as props) that map the FullCalendar event delta to a typed update payload and call the `useAppointments` update mutation; revert the calendar event on mutation error (e.g. a 409 double-booking)
- [x] T085 [P] [US1] `AppointmentModal` client component (`"use client"`) — the Create/Edit overlay built with React Hook Form + the Zod resolver importing the T074 `packages/shared` schema; fields for patient, treatment type, start time, duration (auto-filled from the treatment type, editable), status, notes, and an optional weekly-recurrence toggle; co-located `AppointmentModal.module.css` in `apps/web/src/features/appointments/components/AppointmentModal/` — one component per file, styled via CSS Modules + `tokens.css`
- [x] T086 [P] [US1] `PatientPicker` client component — a searchable select over existing patients (reusing the M3 `usePatients` hook) with an inline "Create New Patient" affordance that renders the existing M3 `PatientForm` and auto-selects the newly created patient on save; co-located `PatientPicker.module.css` in `apps/web/src/features/appointments/components/PatientPicker/` — one component per file
- [x] T087 [P] [US1] `AppointmentStatusControl` client component — renders the status transition actions for an appointment, showing only the legal next statuses derived from the pure `statusTransitions` reducer in `packages/utils`, and calls the `useAppointments` `applyStatus` mutation; co-located `AppointmentStatusControl.module.css` in `apps/web/src/features/appointments/components/AppointmentStatusControl/`
- [x] T088 [US1] Integrate live appointments into the `/dashboard/calendar` route at `apps/web/src/app/(dashboard)/calendar/page.tsx` — replace the M4 mock event data with the `useAppointments` windowed query, open `AppointmentModal` in create mode on a calendar date-select and in edit mode on an event-click, and pass the `eventDrop`/`eventResize` handlers (T084) wired to the update mutation
- [x] T089 [P] [US1] CSS-Modules / design-token audit of all M5 components (`AppointmentModal`, `PatientPicker`, `AppointmentStatusControl`, and the `CalendarView` changes) — confirm every color/spacing/radius references a `var(--…)` token in `apps/web/src/styles/tokens.css`, no hard-coded hex or px, no inline `style` literals, no CSS-in-JS imports, exactly one component per `.tsx` file, and `"use client"` only where form state or drag handlers require it

### Verification (Principle V — milestone Definition of Done)

- [x] T090 [US1] Run `pnpm turbo run typecheck` — zero errors; confirm no `any` and no type casts were introduced
- [x] T091 [US1] Run `pnpm --filter api test:e2e` — `appointments.e2e-spec.ts` green with all five assertions; `apps/api` controllers/services coverage ≥ 75%
- [x] T092 [US1] Run `pnpm turbo run test` — the `packages/utils/src/appointment/overlap.test.ts` suite green; `packages/utils` coverage ≥ 80%
- [x] T093 [US1] Run `pnpm --filter web test:e2e` — `appointment-lifecycle.cy.ts`, `new-patient-and-appointment.cy.ts`, and `existing-patient-appointment.cy.ts` all green

**Checkpoint**: User Story 1 (Schedule and Manage Appointments) is complete and
independently testable — live appointment CRUD, drag-and-drop rescheduling, resize,
recurrence, double-booking prevention, and the status state machine all work end to end on
the calendar.

---

## Phase 6: Milestone 2 — Homepage & Landing Experience (User Story 5, Priority P5) ✅ COMPLETE

**Goal**: Replace the generic SaaS placeholder homepage with a sleek, modern, welcoming
landing experience tuned to a wellness/health-clinic audience, AND introduce a **global,
auth-aware `SiteHeader`** rendered across the entire app. Deliver a pastel design-token
palette; the global sticky header (logo placeholder + navigation + an auth-aware action
slot); an engaging `Hero`; a feature-highlights section composed of reusable `FeatureCard`s;
and a `SiteFooter`. The header lives in the **root layout** so it appears on every route
(marketing, auth, and dashboard). Its action slot is state-aware: an unauthenticated visitor
sees a **"Sign in"** button linking to `/login`; an authenticated practitioner instead sees
a circular **`Avatar`** (pastel background + the first letter of their email) that opens a
**`UserMenu`** popover with placeholder menu items. The generic "Start free trial" and
"See pricing" buttons are removed. This delivers the marketing-site half of User Story 5 and
satisfies FR-006 (a public homepage with marketing copy and feature highlights) and FR-007
(public pages require no authentication; the header degrades gracefully for visitors).

**Scope note**: M2 adds **no new API endpoints and no NestJS code** — the header's auth
awareness reuses the existing M1 `GET /auth/me` endpoint and the existing `fetchWithAuth`
client (`apps/web/src/lib/dashboard-api.ts`), so M2 has **no Supertest API E2E layer**. M2
_does_ introduce one pure-logic module — the avatar derivation in `packages/utils` — which
ships **Jest unit tests** (Constitution Principle V; `packages/utils` coverage ≥ 80%). The
UI is covered by **Cypress** specs for the homepage and for the global header in both auth
states. Pricing / features / contact / legal sub-pages remain out of scope for this
homepage-focused redefinition and can be added later as additional `(marketing)` routes.

**Auth model (drives the header architecture)**: the access token lives only in client
memory and the refresh token is an httpOnly cookie — the server cannot reliably know auth
validity, so **auth state is resolved client-side**. The header therefore renders a client
component that calls `GET /auth/me` through `fetchWithAuth` via a React Query hook: a
resolved user ⇒ authenticated (show `Avatar` / `UserMenu`); a `401` ⇒ unauthenticated (show
"Sign in"). This requires `QueryProvider` to wrap the whole app, not just the dashboard.

**Independent Test**: (1) As an unauthenticated visitor, load `/` and confirm the global
sticky header shows the logo placeholder, navigation, and a "Sign in" button linking to
`/login`; the hero, feature grid, and footer render; the old "Start free trial" /
"See pricing" buttons are absent. (2) Load a non-marketing route (e.g. `/login`) and confirm
the same global header is present. (3) Log in, reload, and confirm the "Sign in" button is
replaced by a circular avatar showing the uppercased first letter of the user's email on a
pastel background; click the avatar and confirm a popover menu with placeholder items opens,
and closes on Escape and on an outside click.

**Depends on**: M0 (Next.js App Router scaffold, `@clinic/ui`, `QueryProvider`, design
tokens) and **M1** (the `GET /auth/me` endpoint and the `fetchWithAuth` refresh-aware
client). **No dependency on M3–M12** — M2 can still ship independently and in any order
relative to the calendar, CRM, i18n, dashboard, and notification milestones.

### Constitution enforcement (applies to every task in this phase)

- **Principle II — Separation of Concerns**: components hold presentational JSX only.
  Marketing copy lives in `apps/web/src/features/marketing/content.ts`. The avatar logic —
  deriving the displayed initial from an email and choosing a deterministic pastel colour —
  is **pure logic and MUST live in `packages/utils`**, never inline in the `Avatar`
  component. Server-state fetching goes through a React Query hook, never a `useEffect`.
- **Principle III — SOLID & Simplicity**: small single-purpose components — `Avatar` is a
  pure presentational circle, `UserMenu` owns only the popover, `SiteHeader` only composes;
  no popover/menu library, no speculative theming layer; `const` only, no `let`.
- **Principle IV — Type Safety**: no `any`, no type casting; every component declares an
  explicit typed props interface; the avatar colour variant is a string-union type exported
  from `packages/utils`; the `/auth/me` response is typed via the `@clinic/shared` `auth`
  user shape; components return `JSX.Element` as in the existing pages.
- **Principle V — Test-Backed Delivery**: the avatar `packages/utils` Jest spec and the two
  Cypress specs are written FIRST and confirmed FAILING before implementation; the legacy
  `smoke.cy.ts` is updated in lockstep so the suite stays green after the redesign.
- **Principle VII — Component & Styling Discipline (NON-NEGOTIABLE for this UI milestone)**:
  Server Components by default — `"use client"` ONLY where state/DOM events are strictly
  required: `SiteHeader` (auth-state query) and `UserMenu` (popover toggle) qualify; `Avatar`,
  `Logo`, `Hero`, `FeatureCard`, `FeatureGrid`, and `SiteFooter` stay Server Components.
  Exactly ONE component per `.tsx` file with a co-located `[Name].module.css`; **CSS Modules
  exclusively** — no Tailwind, no CSS-in-JS, no inline `style` attributes (the avatar's
  per-user pastel colour is applied via a CSS-Module modifier class chosen from the util's
  variant, NEVER an inline style); every colour/spacing/radius references a `var(--…)` token
  in `tokens.css` — raw hex/px in any `*.module.css` is forbidden and stylelint-enforced.

### Story setup

- [x] T094 [US5] Confirm M2 needs no new npm dependencies — the homepage and global header build only on the existing Next.js 14 App Router, React 18, React Query, `@clinic/ui`, and the existing `fetchWithAuth` client; the popover uses no third-party library. Create the `apps/web/src/features/marketing/` folder (marketing components + content); confirm global app-chrome components will live under `apps/web/src/components/`

### Tests for User Story 5 — M2 scope (REQUIRED — Constitution Principle V) ⚠️

> **NOTE: Write these specs FIRST and confirm they FAIL before implementing T099–T113.**

- [x] T095 [P] [US5] Jest unit tests for the avatar derivation util in `packages/utils/src/avatar/avatar.test.ts` — cover `getEmailInitial`: a normal email returns the uppercased first letter, an already-uppercase email is stable, a leading-whitespace or empty email returns the `'?'` fallback, a non-ASCII first character is preserved; cover `pickAvatarColorVariant`: the same email always yields the same variant (determinism), the result is always a member of the exported variant set, and a spread of sample emails distributes across more than one variant; assert ≥ 80% line/branch coverage of the module
- [x] T096 [P] [US5] Cypress spec `apps/web/cypress/e2e/marketing-homepage.cy.ts` — visit `/` unauthenticated and assert: the global `SiteHeader` (`data-testid="site-header"`) is visible with the logo placeholder, navigation, and a "Sign in" action; the header stays visible after scrolling to the page bottom (sticky); the `Hero` headline + subcopy render; the feature-highlights grid renders one card per content entry; the `SiteFooter` renders; the buttons "Start free trial" and "See pricing" are ABSENT; and at a mobile viewport the header and hero remain usable. Visible outcomes only — no snapshot assertions
- [x] T097 [P] [US5] Cypress spec `apps/web/cypress/e2e/global-header.cy.ts` — prove the header is global and auth-aware: (unauthenticated) the `SiteHeader` renders on `/` AND on a non-marketing route such as `/login`, and the "Sign in" action navigates to `/login`; (authenticated) after `cy.resetDb()` + `cy.loginAs()` with the seeded demo practitioner, reload and assert the "Sign in" button is gone and a circular avatar (`data-testid="user-avatar"`) shows the uppercased first letter of the seeded email; clicking the avatar opens the `UserMenu` popover (`data-testid="user-menu"`) with its placeholder items, and the popover closes on Escape and on an outside click
- [x] T098 [P] [US5] Update the legacy Cypress spec `apps/web/cypress/e2e/smoke.cy.ts` — remove the assertions for the deleted "Start free trial" / "See pricing" buttons and the old "Run your clinic" headline, and re-point its homepage check at the new `data-testid="marketing-home"` landmark and the new hero copy, keeping the suite green after M2 lands

### Pure logic — `packages/utils` (Principle II)

- [x] T099 [P] [US5] Implement the avatar derivation util in `packages/utils/src/avatar/avatar.ts` and export it from `packages/utils/src/avatar/index.ts` plus the package barrel — `getEmailInitial(email: string): string` returns the uppercased first character of a trimmed email, or `'?'` when the email is empty/blank; `pickAvatarColorVariant(email: string): AvatarColorVariant` deterministically hashes the email and maps it onto the exported, ordered `readonly` `AVATAR_COLOR_VARIANTS` list, returning one member of the `AvatarColorVariant` string-union type (e.g. `'mint' | 'lavender' | 'peach' | 'blush' | 'sky' | 'sage'`); pure functions, no side effects — makes T095 pass

### Design tokens & content (foundational — block the M2 components)

- [x] T100 [P] [US5] Add the pastel wellness design-token set to `apps/web/src/styles/tokens.css` — a soft health-clinic palette: marketing surfaces (`--color-marketing-bg`, `--color-marketing-surface`, `--color-marketing-text`, `--color-marketing-text-muted`), a pastel accent ramp with ONE token per avatar variant (`--color-accent-mint`, `--color-accent-lavender`, `--color-accent-peach`, `--color-accent-blush`, `--color-accent-sky`, `--color-accent-sage`) so `Avatar.module.css` has a token for every `AvatarColorVariant`, plus header/layout tokens (`--header-height`, a `--z-header` layer above page content, `--section-max-width`, section vertical-rhythm spacing). These tokens are the ONLY place raw hex/px values may appear for M2 — every M2 `*.module.css` references them via `var(--…)`
- [x] T101 [P] [US5] Create the typed marketing content module `apps/web/src/features/marketing/content.ts` — a `readonly` (`as const`) array of feature highlights (each with an icon identifier, a title, and a description aimed at independent clinic practitioners) plus the hero headline / subcopy / CTA-label constants; the single source of marketing copy consumed by `Hero` and `FeatureGrid`; explicit exported types, no `any`

### Auth state awareness — `apps/web/src/features/auth` (Principle II)

- [x] T102 [P] [US5] Create the `useCurrentUser` React Query hook in `apps/web/src/features/auth/api/useCurrentUser.ts` — a `useQuery` keyed `['auth', 'me']` whose query function calls `fetchWithAuth` (`apps/web/src/lib/dashboard-api.ts`) against `GET /auth/me`, with `retry: false` so a `401` on a public page resolves quickly to "unauthenticated"; returns the typed current user (or `undefined`) plus `isLoading`; type the response with the existing `@clinic/shared` `auth` user shape (the type of `AuthSuccess['user']`). Server state via React Query only — no `useEffect` data fetching

### Global app-chrome components — `apps/web/src/components` (Principle VII)

> Global chrome (used across every route) lives in `apps/web/src/components/`, NOT in
> `features/marketing/`. One component per `.tsx`, each with a co-located `[Name].module.css`.

- [x] T103 [P] [US5] `Logo` component — `apps/web/src/components/Logo/Logo.tsx` + `Logo.module.css`. A self-contained logo placeholder (inline SVG mark + wordmark) with a typed `size` prop and an accessible name, wrapped in a `Link` to `/`; reused by `SiteHeader` and `SiteFooter`; Server Component (renders fine inside the client `SiteHeader`)
- [x] T104 [P] [US5] `Avatar` component — `apps/web/src/components/Avatar/Avatar.tsx` + `Avatar.module.css`. A purely presentational circular avatar: takes a typed `email` prop, calls `getEmailInitial` and `pickAvatarColorVariant` from `packages/utils` (T099), renders the initial, and applies the pastel background by selecting a CSS-Module **modifier class** keyed to the variant — one `.color-<variant>` class per `AvatarColorVariant`, each setting `background` to the matching `--color-accent-*` token, NO inline styles; `data-testid="user-avatar"`; depends on T099 (util) and T100 (tokens); Server Component
- [x] T105 [US5] `UserMenu` component (`"use client"`) — `apps/web/src/components/UserMenu/UserMenu.tsx` + `UserMenu.module.css`. Renders the `Avatar` (T104) as a `<button>` that toggles a popover (`data-testid="user-menu"`); the popover is a CSS-Modules-styled element positioned beneath the avatar with placeholder menu items (e.g. "Profile", "Settings", "Sign out" — non-functional placeholders); manages only open/close state; closes on Escape and on an outside click; correct `aria-haspopup` / `aria-expanded` and focus handling; no popover library; depends on T104 (Avatar)
- [x] T106 [US5] `SiteHeader` component (`"use client"`) — `apps/web/src/components/SiteHeader/SiteHeader.tsx` + `SiteHeader.module.css`. The global sticky header (`data-testid="site-header"`): renders `<Logo />`, a `<nav>` whose links use root-relative `/#…` hrefs (e.g. `/#features`) so they work from any route, and an auth-aware action slot driven by `useCurrentUser` (T102) — while loading or when unauthenticated it shows a "Sign in" `Button` (`@clinic/ui`) linking to `/login`; when a user is resolved it shows `<UserMenu />` (T105); pinned via `position: sticky; top: 0` using the `--header-height` / `--z-header` tokens; depends on T102 (useCurrentUser), T103 (Logo), and T105 (UserMenu)

### Marketing components — `apps/web/src/features/marketing/components` (Principle VII)

- [x] T107 [P] [US5] `Hero` component — `apps/web/src/features/marketing/components/Hero/Hero.tsx` + `Hero.module.css`. The engaging hero section: a welcoming headline and supportive subcopy (from the T101 content module), a primary CTA linking to `/login`, and a decorative pastel visual implemented in pure CSS (gradient/blob — no external image asset); mobile-first responsive; Server Component
- [x] T108 [P] [US5] `FeatureCard` component — `apps/web/src/features/marketing/components/FeatureCard/FeatureCard.tsx` + `FeatureCard.module.css`. A single reusable feature-highlight card with a typed `FeatureCardProps` (icon, title, description); pastel surface styled via the T100 tokens; Server Component
- [x] T109 [US5] `FeatureGrid` component — `apps/web/src/features/marketing/components/FeatureGrid/FeatureGrid.tsx` + `FeatureGrid.module.css`. A `<section id="features">` (the header-nav anchor target) with a section heading that maps the T101 feature content to `<FeatureCard />`s in a responsive grid; depends on T108 (FeatureCard) and T101 (content); Server Component
- [x] T110 [P] [US5] `SiteFooter` component — `apps/web/src/features/marketing/components/SiteFooter/SiteFooter.tsx` + `SiteFooter.module.css`. A semantic `<footer>` landmark with a small `<Logo />`, a copyright line, and lightweight nav/legal links; depends on T103 (Logo) and T100 (tokens); Server Component

### Page assembly & layout architecture — `apps/web/src/app` (Principle VII)

- [x] T111 [US5] Make the header global — update the root layout `apps/web/src/app/layout.tsx` to wrap the app in `QueryProvider` and render `<SiteHeader />` above `{children}`, so the header appears on every route; and remove the now-redundant nested `QueryProvider` from `apps/web/src/app/(dashboard)/layout.tsx` so the whole app shares a single query client (the dashboard layout keeps only its dashboard-specific shell, if any); depends on T106 (SiteHeader)
- [x] T112 [P] [US5] Update the `(marketing)` route-group layout `apps/web/src/app/(marketing)/layout.tsx` — since the header is now global in the root layout, this layout renders only `{children}` followed by `<SiteFooter />` (the footer stays marketing-scoped); depends on T110 (SiteFooter)
- [x] T113 [US5] Move the homepage into the route group — create `apps/web/src/app/(marketing)/page.tsx` as a Server Component composing `<Hero />` and `<FeatureGrid />` inside a `data-testid="marketing-home"` landmark, export homepage SEO `metadata` (title, description, openGraph), AND delete the old `apps/web/src/app/page.tsx` and `apps/web/src/app/page.module.css` in the same change so Next.js does not resolve two routes to `/`; depends on T107 (Hero) and T109 (FeatureGrid) — the complete homepage shell also requires T111 (global header) and T112 (marketing footer)

### Verification (Principle V — milestone Definition of Done)

- [x] T114 [P] [US5] CSS-Modules / design-token audit of all M2 files — confirm exactly one component per `.tsx` with a co-located `*.module.css`, every colour/spacing/radius references a `tokens.css` `var(--…)` (no raw hex/px), no inline `style` attributes (incl. the avatar colour, which MUST use a modifier class), no CSS-in-JS imports, `"use client"` present only on `SiteHeader` and `UserMenu`, and strict typing with no `any` and no casts
- [x] T115 [US5] Run `pnpm turbo run typecheck` — zero errors; confirm no `any` and no type casts were introduced
- [x] T116 [US5] Run `pnpm turbo run test` — the `packages/utils/src/avatar/avatar.test.ts` suite is green and `packages/utils` coverage is ≥ 80%
- [x] T117 [US5] Run `pnpm --filter web test:e2e` — `marketing-homepage.cy.ts`, `global-header.cy.ts`, and the updated `smoke.cy.ts` all green
- [x] T118 [US5] Run a Lighthouse audit on `/` and confirm performance, accessibility, and SEO each score ≥ 90 (plan §Performance Goals) — verify semantic landmarks (`header` / `nav` / `main` / `footer`), accessible names on the logo, the "Sign in" action, and the avatar button, and sufficient pastel-palette colour contrast (plan §Performance Goals) — verify semantic landmarks (`header` / `nav` / `main` / `footer`), accessible names on the logo, the "Sign in" action, and the avatar button, and sufficient pastel-palette colour contrast

**Checkpoint**: User Story 5's marketing surface is complete and independently testable — a
sleek pastel homepage renders for visitors, and a single global, auth-aware `SiteHeader`
appears on every route, showing "Sign in" to visitors and an `Avatar` + `UserMenu` popover
to authenticated practitioners.

### Dependencies within Milestone 2

- T094 (setup) → first.
- T095–T098 (unit + Cypress specs) are written next and must FAIL before T099–T113.
- T099 (avatar util) blocks T104 (Avatar) and is verified by T095 / T116.
- T100 (tokens) blocks every component; T101 (content) blocks T107 / T109; T102 (useCurrentUser) blocks T106.
- T103 (Logo) blocks T106 (SiteHeader) and T110 (SiteFooter); T104 (Avatar) blocks T105 (UserMenu); T105 blocks T106.
- T108 (FeatureCard) blocks T109 (FeatureGrid).
- T106 (SiteHeader) blocks T111 (root layout); T110 (SiteFooter) blocks T112 (marketing layout).
- T107 + T109 block T113 (homepage); the full homepage shell also needs T111 + T112.
- T114–T118 (verification) run after T113.

### Parallel execution — Milestone 2

```text
# Specs first — all four must fail before implementation:
T095  Jest avatar util spec      — packages/utils/src/avatar/avatar.test.ts
T096  Cypress marketing-homepage — apps/web/cypress/e2e/marketing-homepage.cy.ts
T097  Cypress global-header      — apps/web/cypress/e2e/global-header.cy.ts
T098  Update legacy smoke spec   — apps/web/cypress/e2e/smoke.cy.ts

# Foundational — all independent files, run together:
T099  Avatar util       — packages/utils/src/avatar/avatar.ts
T100  Pastel tokens     — apps/web/src/styles/tokens.css
T101  Marketing content — apps/web/src/features/marketing/content.ts
T102  useCurrentUser    — apps/web/src/features/auth/api/useCurrentUser.ts

# Leaf components — after tokens/content/util land:
T103  Logo         — apps/web/src/components/Logo/
T104  Avatar       — apps/web/src/components/Avatar/
T107  Hero         — apps/web/src/features/marketing/components/Hero/
T108  FeatureCard  — apps/web/src/features/marketing/components/FeatureCard/
T110  SiteFooter   — apps/web/src/features/marketing/components/SiteFooter/
```

---

## Phase 7: Milestone 6 — SOAP Notes, Patient Profile & UX / Routing Refactor (US2 — clinical notes + structural UX)

**Goal**: Close User Story 2 by delivering the clinical workflow on the patient
profile (Appointment History list, SOAP note form, Attachments UI), AND fold in
three structural UX / routing improvements agreed 2026-05-24:

1. Flatten `/dashboard/*` URLs by renaming `app/(dashboard)` → `app/(app)` and
   lifting children up (so the URLs become `/calendar`, `/patients`,
   `/patients/[id]`, `/treatment-types`; `/dashboard` is preserved as the
   landing/home).
2. Add a global patient search to the authenticated `SiteHeader`.
3. Make the patient name a link inside the calendar's appointment modal.

**Detailed design**: [`m6-design.md`](./m6-design.md). Covers FR-019, FR-020,
FR-022.

**Independent Test**: An authenticated practitioner can (a) reach every authed
page through its new flat URL and an unauthenticated visitor is redirected to
`/login?next=…`; (b) type a patient's name into the header search and land on
their profile via arrow-down + Enter; (c) click the patient name in the
calendar's edit-mode appointment modal and land on `/patients/[id]`; (d) on the
profile, see the patient's appointment history, add a SOAP note from an
appointment row, edit it, upload a file attachment, and reload — every change
persists and a SOAP note attached to a foreign-clinic appointment is rejected.

**Depends on**: M3 (patients, attachments endpoints), M5 (appointments,
`AppointmentModal`). **Blocks**: M8 (dashboard recent-activity feed reads SOAP
notes — was M7 before the 2026-05-25 late-afternoon i18n insertion), M10 (the
M10 PRD Flow #2 "Daily Routine" Cypress spec sequences SOAP-note creation
before invoice generation — was M9 / originally M8).

### Constitution enforcement (applies to every task in this phase)

Same enforcement block as M5 / M2 (see Constitution v1.2.0). Highlights for M6:

- **Principle II — Separation of Concerns**: SOAP validation in
  `packages/utils/src/soap/validateSoap.ts`; route segment constants in
  `apps/web/src/lib/routes.ts`; no inline branching in components or controllers.
- **Principle IV — Type Safety**: DTOs inferred via `z.infer` from the
  `packages/shared` `soapNoteSectionsSchema`, which is reused by the API
  validation pipe AND the form resolver — no duplicated rules.
- **Principle V — Test-Backed Delivery**: tests below are written FIRST and
  must FAIL before implementation; coverage gates enforced.
- **Principle VI — Multi-Tenant Isolation**: `SoapNoteService` uses
  `TenantContext`; a SOAP note may not be attached to an appointment from
  another clinic; cross-tenant probe test mandatory.
- **Principle VII — Component & Styling Discipline**: every page that moves
  during the routing flattening stays a thin Server Component shell over a
  `*PageClient`; new components are one-per-file with co-located
  `*.module.css` referencing pastel/dashboard tokens; no inline styles.

### Story setup

- [x] T119 [US2] Confirm M6 needs no new npm dependencies — the SOAP module
      builds on existing NestJS + Prisma; the global search uses a hand-rolled
      WAI-ARIA combobox (no popover library); the routing refactor is pure
      Next.js App Router rearrangement
- [x] T120 [US2] Create `apps/web/src/lib/routes.ts` exporting
      `APP_ROUTE_SEGMENTS = ['dashboard', 'calendar', 'patients', 'treatment-types'] as const`,
      `HOME_PATH = '/dashboard'`, `LOGIN_PATH = '/login'`, and
      `GUEST_PATHS = ['/login', '/signup', '/forgot-password'] as const` — the
      single source of truth consumed by `middleware.ts`, the `useCurrentUser`
      post-login redirect, and any nav link-builder

### Tests for User Story 2 — M6 scope (REQUIRED — Constitution Principle V) ⚠️

> **NOTE: Write these tests FIRST and ensure they FAIL before implementing T127–T146.**

- [x] T121 [P] [US2] Jest unit tests for SOAP validation in
      `packages/utils/src/soap/validateSoap.test.ts` — cover all-fields-empty,
      one-empty-field, whitespace-only, trims preserving inner whitespace,
      max-length per field, mixed errors aggregated; assert ≥ 80% line/branch
      coverage of the module
- [x] T122 [P] [US2] API E2E spec
      `apps/api/test/e2e/soap-notes/soap-notes.e2e-spec.ts` proving the five
      required assertions — (1) auth: no/invalid token → 401 on every
      `/patients/:id/soap-notes` and `/soap-notes/:id` route; (2) tenant
      isolation: clinic A receives 404 for clinic B's patient on `GET list`
      and 404 for clinic B's SOAP note on `GET/PATCH /soap-notes/:id`;
      (3) DTO validation: empty/whitespace section → 400 with Zod error shape,
      missing `subjective`/`objective`/`assessment`/`plan` → 400;
      (4) happy path: `POST → GET list → GET /:id → PATCH` round-trip with
      `authorId` set to the caller; (5) edge cases: cross-clinic appointment
      link → 409 or 404; a second SOAP for the same `appointmentId` → 409;
      `PATCH` preserves `createdAt` and advances `updatedAt`; `appointmentId`
      omitted on create stores `null`
- [x] T123 [P] [US2] Cypress spec `apps/web/cypress/e2e/soap-note-form.cy.ts` —
      from a seeded patient with at least one past appointment, navigate
      `/patients/[id]`, click "Add SOAP Note" on an appointment-history row,
      fill the four sections, save, reload, assert the note renders inside the
      `SoapNoteList`; then edit the note, save, reload, assert the new content;
      attempt to save with an empty `subjective` and assert the inline
      validation error
- [x] T124 [P] [US2] Cypress spec
      `apps/web/cypress/e2e/global-patient-search.cy.ts` — log in, focus the
      header search, type a partial name (≥ 2 chars), assert the listbox
      renders results, arrow-down + Enter navigates to `/patients/[id]`;
      Escape closes the listbox; ≤ 1 character shows no listbox; click outside
      closes
- [x] T125 [P] [US2] Cypress spec
      `apps/web/cypress/e2e/routing-flattening.cy.ts` — authenticated:
      `/dashboard`, `/calendar`, `/patients`, `/patients/new`,
      `/treatment-types` all load and render their landmarks; unauthenticated:
      visiting each redirects to `/login?next=<path>`; the legacy
      `/dashboard/calendar` URL is **not** expected to work (no redirect, no
      backward compatibility — internal change before public launch)
- [x] T126 [P] [US2] Update every existing Cypress spec that references
      `/dashboard/<segment>` URLs to the new flat URLs in the same change so
      the suite stays green — files: `patients-crud.cy.ts`,
      `calendar-renders.cy.ts`, `appointment-lifecycle.cy.ts`,
      `new-patient-and-appointment.cy.ts`,
      `existing-patient-appointment.cy.ts`, `signup-login.cy.ts`,
      `global-header.cy.ts`; ALSO extend `appointment-lifecycle.cy.ts` with a
      new assertion: open the calendar's edit-mode `AppointmentModal`, click
      the patient name, assert `location.pathname === '/patients/<id>'`

### Pure logic — `packages/utils` (Principle II)

- [x] T127 [US2] Implement `validateSoap` in
      `packages/utils/src/soap/validateSoap.ts` and export from
      `packages/utils/src/soap/index.ts` plus the package barrel — pure
      function: `validateSoap(input, maxLen?) → { ok, trimmed, errors[] }`
      with `errors[]` aggregating `{ field, code: 'empty' | 'too_long' }`;
      no side effects; makes T121 pass

### Shared contracts — `packages/shared` (Principle IV)

- [x] T128 [P] [US2] SOAP-note Zod schemas in
      `packages/shared/src/schemas/soap-note.ts` — `soapNoteSectionsSchema`
      (four required trimmed non-empty strings), `createSoapNoteSchema`
      (extends sections with optional `appointmentId: z.string().cuid()`),
      `updateSoapNoteSchema` (`soapNoteSectionsSchema.partial()`),
      `soapNoteResponseSchema`; export inferred types via `z.infer`;
      re-export from `packages/shared/src/schemas/index.ts` — no
      hand-written interfaces

### Data layer — `packages/db` (Principle VI)

- [x] T129 [US2] Add the `SoapNote` model to
      `packages/db/prisma/schema.prisma` — fields: `id` (cuid PK), `patientId`
      (FK → `Patient`), `appointmentId` (`String?` FK → `Appointment` with
      `@unique` to enforce one-per-appointment), `authorId` (FK → `User`),
      `subjective`, `objective`, `assessment`, `plan` (all `String`),
      `createdAt`, `updatedAt`; `@@index([patientId, createdAt])`; add
      `soapNotes SoapNote[]` back-relation to `Patient`, `soapNote SoapNote?`
      to `Appointment`, and `authoredSoapNotes SoapNote[]` to `User`
- [x] T130 [US2] Create and apply the migration via
      `pnpm --filter @clinic/db prisma migrate dev`, and attach one example
      SOAP note to a seeded appointment in `packages/db/prisma/seed.ts` so the
      patient profile in dev is non-empty
- [x] T131 [US2] Extend the tenant Prisma extension in
      `apps/api/src/common/tenant/` so `SoapNote` reads/writes auto-scope to
      the caller's clinic via the `patientId → patient.clinicId` join
      (matches the M3 `Attachment` pattern, which scopes via `Patient`)

### API — `apps/api/src/soap-notes` (Principles II, III, VI)

- [x] T132 [US2] `SoapNoteService` in
      `apps/api/src/soap-notes/soap-note.service.ts` — `list(patientId)`
      (tenant-scoped, most-recent-first); `getById(id)`; `create(patientId,
dto)` (validates the optional `appointmentId` resolves under the same
      clinic — relies on the tenant extension; throws `ConflictException` 409
      if a SOAP note already exists for that `appointmentId`; resolves
      `authorId` from `TenantContext`); `update(id, dto)` (preserves
      `createdAt`, advances `updatedAt`); no inline branching — delegates
      section validation to `validateSoap` from `packages/utils`
- [x] T133 [P] [US2] SOAP-note DTOs via `createZodDto` from the
      `packages/shared` schemas (T128) in `apps/api/src/soap-notes/dto/` —
      `create-soap-note.dto.ts`, `update-soap-note.dto.ts`; no hand-written
      interfaces
- [x] T134 [US2] `SoapNoteController` in
      `apps/api/src/soap-notes/soap-note.controller.ts` — implements the
      routes in `contracts/soap-notes.md`
      (`GET /patients/:patientId/soap-notes`, `GET /soap-notes/:id`,
      `POST /patients/:patientId/soap-notes`, `PATCH /soap-notes/:id`);
      routing + DTO binding + Swagger decorators ONLY — all logic delegated
      to `SoapNoteService`
- [x] T135 [US2] `SoapNoteModule` in
      `apps/api/src/soap-notes/soap-note.module.ts`; register it in
      `apps/api/src/app.module.ts`

### Frontend — routing flattening (foundational; blocks other M6 frontend work) (Principle VII)

- [x] T136 [US2] Rename `apps/web/src/app/(dashboard)/` →
      `apps/web/src/app/(app)/`, then move every child of the nested literal
      `dashboard/` directory UP into the route-group root so the resulting
      layout is: `(app)/layout.tsx`, `(app)/dashboard/page.tsx` (preserved
      home), `(app)/calendar/page.tsx`, `(app)/treatment-types/page.tsx`,
      `(app)/patients/page.tsx`, `(app)/patients/new/page.tsx`,
      `(app)/patients/[id]/page.tsx`; the co-located `*PageClient.tsx` and
      `*PageClient.module.css` siblings move with each `page.tsx`. The
      route-group `layout.tsx` is unchanged in behavior. Each moved
      `page.tsx` stays a thin Server Component shell over its existing
      `*PageClient` Client Component (Constitution VII)
- [x] T137 [US2] Rewrite `apps/web/src/middleware.ts` to source its protected
      list from `apps/web/src/lib/routes.ts` (T120) — iterate
      `APP_ROUTE_SEGMENTS` to decide whether a request hits a protected
      route, redirect missing-cookie requests to
      `/login?next=<path>`, redirect authenticated visits to `GUEST_PATHS` to
      `HOME_PATH`, and emit `config.matcher` from `[...APP_ROUTE_SEGMENTS.map(s => \`/\${s}/:path\*\`), ...GUEST_PATHS]`
- [x] T138 [US2] Update every internal `/dashboard/<segment>` reference in
      `apps/web/src/` to the flat URL, sourcing constants from
      `apps/web/src/lib/routes.ts` (T120) where the path is dynamic — files
      identified by grep: `PatientsPageClient.tsx`,
      `NewPatientPageClient.tsx`, `PatientDetailPageClient.tsx`,
      `features/patients/components/PatientTable/PatientTable.tsx`,
      `features/patients/components/PatientProfile/PatientProfile.tsx`,
      `features/patients/components/PatientForm/PatientForm.tsx`; verify with
      a follow-up grep that NO `/dashboard/<segment>` literals remain
      anywhere under `apps/web/src/`

### Frontend — SOAP notes feature (Principle VII)

- [x] T139 [US2] React Query SOAP-note hooks in
      `apps/web/src/features/soap-notes/api/useSoapNotes.ts` — list query
      keyed by `patientId`; `create` and `update` mutations invalidating the
      list on success; types inferred from the `packages/shared` schemas;
      server state via React Query only — no `useEffect` data fetching
- [x] T140 [P] [US2] `SoapNoteForm` client component (`"use client"`) — React
      Hook Form + Zod resolver importing the T128 `soapNoteSectionsSchema`;
      four labelled `<textarea>` fields; submits via the T139 hook; opened
      from the patient profile in either "Add for appointment" mode
      (prefilled + locked `appointmentId`) or "Add unlinked" mode; co-located
      `SoapNoteForm.module.css` in
      `apps/web/src/features/soap-notes/components/SoapNoteForm/`
- [x] T141 [P] [US2] `SoapNoteItem` client component — renders one saved
      SOAP note with expand/collapse, an "Edit" button (re-opens the form),
      and shows `createdAt` / `updatedAt`; co-located
      `SoapNoteItem.module.css` in
      `apps/web/src/features/soap-notes/components/SoapNoteItem/`
- [x] T142 [US2] `SoapNoteList` client component — wraps the T139 list query
      with loading / empty / error states; maps results to `<SoapNoteItem />`;
      co-located `SoapNoteList.module.css` in
      `apps/web/src/features/soap-notes/components/SoapNoteList/`

### Frontend — patient profile enrichment (Principle VII)

- [x] T143 [US2] `PatientAppointmentHistory` client component — a read-only,
      reverse-chronological table of the patient's appointments; reuses the
      M5 `useAppointments` hook with a wide window and `patientId` filter (or
      a thin wrapper hook); each row shows the date, treatment-type color
      tag, status tag, and either an "Add SOAP Note" button (if no note
      exists for that appointment) or an inline `<SoapNoteItem />` (if a note
      exists); co-located `PatientAppointmentHistory.module.css` in
      `apps/web/src/features/patients/components/PatientAppointmentHistory/`
- [x] T144 [US2] `AttachmentList` client component — calls the existing M3
      `GET /patients/:id/attachments` via a new
      `usePatientAttachments(patientId)` React Query hook in
      `apps/web/src/features/patients/api/`; renders rows with filename,
      MIME icon, size, and a download link; co-located
      `AttachmentList.module.css` in
      `apps/web/src/features/patients/components/AttachmentList/`
- [x] T145 [US2] Mount the new sections on `PatientProfile` (or its
      consuming `PatientDetailPageClient`) — `<PatientAppointmentHistory />`,
      `<SoapNoteList />` (for unlinked notes), the existing
      `<AttachmentUploader />` from M3, and the new `<AttachmentList />`;
      ensure each section has a clear heading and a stable `data-testid` for
      Cypress

### Frontend — global patient search (Principle VII)

- [x] T146 [US2] `useDebouncedValue<T>(value: T, ms: number)` hook in
      `apps/web/src/lib/useDebouncedValue.ts` — a small `useEffect` +
      `setTimeout` glue hook used by `GlobalPatientSearch`; explicitly typed
      generic, no `any`
- [x] T147 [P] [US2] `GlobalPatientSearchResults` client component
      (`"use client"`) — `role="listbox"` with one `role="option"` per
      result; typed props `{ results, activeIndex, onSelect }`; navigates via
      `next/navigation`'s `useRouter().push('/patients/<id>')`; co-located
      `GlobalPatientSearchResults.module.css` in
      `apps/web/src/components/GlobalPatientSearchResults/`
- [x] T148 [US2] `GlobalPatientSearch` client component (`"use client"`) —
      `role="combobox"` input, owns open + activeIndex state; uses the T146
      hook to debounce typing (250 ms); React Query
      `useQuery(['patients', 'search', debouncedQ], …, { enabled: debouncedQ.length >= 2, staleTime: 30_000 })`
      against `GET /patients?q=…&pageSize=8` via `fetchWithAuth`;
      keyboard handlers for ArrowUp/ArrowDown/Enter/Escape; closes on
      outside-click; `data-testid="global-patient-search"`; co-located
      `GlobalPatientSearch.module.css` in
      `apps/web/src/components/GlobalPatientSearch/`
- [x] T149 [US2] Mount `<GlobalPatientSearch />` inside `SiteHeader` between
      the nav and the auth-aware action slot, gated behind the same
      `useCurrentUser` resolution that drives the avatar — visitors see no
      search input

### Frontend — calendar modal patient link (Principle VII)

- [x] T150 [US2] In
      `apps/web/src/features/appointments/components/AppointmentModal/AppointmentModal.tsx`,
      render the patient name in edit mode as a `next/link` `<Link href={\`/patients/\${patientId}\`}>`that closes the modal on click and navigates;
add a CSS-Module class for the link styling (token-driven, no inline
style); covered by the T126 extension to`appointment-lifecycle.cy.ts`

### Verification (Constitution V — milestone Definition of Done)

- [x] T151 [US2] Run `pnpm turbo run typecheck` — zero errors; confirm no
      `any` and no type casts were introduced
- [x] T152 [US2] Run `pnpm turbo run test` — the
      `packages/utils/src/soap/validateSoap.test.ts` suite is green and
      `packages/utils` coverage is ≥ 80%
- [x] T153 [US2] Run `pnpm --filter api test:e2e` —
      `soap-notes.e2e-spec.ts` green with all five required assertions and
      the cross-clinic / one-per-appointment / `createdAt`-preserved edge
      cases; `apps/api` controllers / services coverage ≥ 75%
- [x] T154 [US2] Run `pnpm --filter web test:e2e` —
      `soap-note-form.cy.ts`, `global-patient-search.cy.ts`, and
      `routing-flattening.cy.ts` are green AND every existing spec rewritten
      in T126 is green
- [x] T155 [US2] Run `pnpm turbo run build` — production build succeeds with
      no Webpack / server-client-boundary errors (the constitution v1.1.0
      final gate)
- [x] T156 [US2] Follow-up grep — `git grep -nE "/dashboard/(calendar|patients|treatment-types)"`
      under `apps/web/src/` returns ZERO matches (the only allowed
      `/dashboard` literal is the bare home path)

**Checkpoint**: User Story 2 (Patient Mini-CRM with clinical notes) is complete
and independently testable end to end; URLs are shallow under an `(app)` route
group; the header carries a global patient search; the calendar modal links
into the profile.

### Dependencies within Milestone 6

- T119 (setup) and T120 (routes constant) → first.
- T121–T126 (tests) are written next and must FAIL before T127–T150.
- T127 (validateSoap) blocks T132 (service) and T140 (form); verified by T121 / T152.
- T128 (Zod schemas) blocks T133 (DTOs) and T140 (form resolver).
- T129 (Prisma model) blocks T130 (migration) and T131 (tenant extension).
- T131 (tenant extension) blocks T132 (service); T132 blocks T134 (controller);
  T134 blocks T135 (module).
- T120 + T136 (route-group rename + lift) blocks T137 (middleware) and T138
  (link rewrite); together those block T143–T149 (any new component that
  uses the flat URLs).
- T139 (hook) blocks T140–T142 (SOAP components); T142 + T143 block T145
  (mount on profile).
- T146 (debounce hook) blocks T148 (search component); T147 + T148 block T149
  (mount in header).
- T151–T156 (verification) run after T150.

### Parallel execution — Milestone 6

```text
# Specs first — all six must fail before implementation:
T121  Jest validateSoap            — packages/utils/src/soap/validateSoap.test.ts
T122  API E2E soap-notes           — apps/api/test/e2e/soap-notes/soap-notes.e2e-spec.ts
T123  Cypress soap-note-form       — apps/web/cypress/e2e/soap-note-form.cy.ts
T124  Cypress global-patient-search — apps/web/cypress/e2e/global-patient-search.cy.ts
T125  Cypress routing-flattening   — apps/web/cypress/e2e/routing-flattening.cy.ts
T126  Update existing Cypress URLs (+ modal-link extension)

# Foundational — all independent files, run together after specs are red:
T127  validateSoap util            — packages/utils/src/soap/validateSoap.ts
T128  SOAP Zod schemas             — packages/shared/src/schemas/soap-note.ts
T129  Prisma SoapNote model        — packages/db/prisma/schema.prisma

# Leaf SOAP components — after T139 hook and T128 schema land:
T140  SoapNoteForm
T141  SoapNoteItem
```

---

## Phase 7.1: Milestone 6.1 — Secure Medical Attachment Viewer (PHI Compliance) (US2 — secure inline preview + first audit-log surface)

**Goal**: Replace the "open a presigned URL in a new tab" download mental model
with a **secure in-app viewer modal** so PHI never lands in the browser address
bar, history, `Referer`, or disk cache; and introduce the project's first
audit-log surface so every attachment view is recorded before the file is
delivered.

**Detailed design**: [`m6.1-design.md`](./m6.1-design.md). Covers FR-038, FR-039,
FR-040, FR-041, SC-010.

**Independent Test**: An authenticated practitioner can (a) on a patient profile
with an existing PDF or image attachment, click "View" in the AttachmentList row
and see the file rendered inline inside a modal whose underlying `<iframe>` is
fed a `blob:` object URL — the browser address bar still reads `/patients/[id]`
and no S3 URL appears in history; (b) close the modal and observe (in DevTools
or via a Cypress spy) that `URL.revokeObjectURL` was called and the iframe is
gone from the DOM; (c) verify in a SQL shell that exactly one new `AuditLog`
row was written for the view, scoped to the caller's `clinicId` and `userId`;
(d) confirm that another clinic's user receives 404 on the same `view-url`
endpoint AND no `AuditLog` row is written under the requesting clinic.

**Depends on**: M3 (Attachment + tenant Prisma extension), M6 (AttachmentList
already mounted on the patient profile). **Blocks**: nothing yet (M7 i18n,
M8 dashboard, M9 notifications all independent of the audit surface); the
`AuditLog` table is the foundation for future PHI-access audit work in M12
(hardening — was M11, originally M10).

### Constitution enforcement (applies to every task in this phase)

Same enforcement block as M6 (see Constitution v1.2.0). Highlights for M6.1:

- **Principle II — Separation of Concerns**: `isInlineViewableMime` in
  `packages/utils/src/attachment/`; the audit `INSERT` in `AuditService`, not
  inline in the controller; the `URL.createObjectURL`/`revokeObjectURL` pair in
  `useObjectUrlForBlob`, not inline in the modal.
- **Principle IV — Type Safety**: `attachmentViewUrlResponseSchema` (Zod) in
  `packages/shared`; DTO inferred via `z.infer`; `AuditAction` is a Prisma enum
  reused as a typed string; no `any`, no casts.
- **Principle V — Test-Backed Delivery**: T161–T163 are written FIRST and must
  FAIL before T164–T172.
- **Principle VI — Multi-Tenant Isolation**: `view-url` endpoint reuses
  `TenantContext`; `AuditLog` is in the tenant-scoped allow-list; cross-clinic
  probe asserts 404 AND zero audit rows under the requesting clinic.
- **Principle VII — Component & Styling Discipline**: `AttachmentViewerModal`
  and `useObjectUrlForBlob` are one component / hook per file with co-located
  `*.module.css`; client component; React Query owns server state; no inline
  styles; no new tab opened anywhere in the flow.

### Story setup

- [x] T157 [US2] Confirm M6.1 needs no new npm dependencies — the modal uses
      native `<dialog>` (same pattern as `AppointmentModal`), the fetch-into-blob
      uses native `fetch`, and presigning reuses `packages/utils/storage`. No
      `react-modal`, no `react-pdf` (browsers render PDFs natively in an
      `<iframe>`).
- [x] T158 [US2] Verify `packages/shared/src/schemas/attachment.ts`
      `ALLOWED_ATTACHMENT_MIME_TYPES` does not include `image/svg+xml` — the
      M6.1 `isInlineViewableMime` helper deliberately rejects SVG because it
      can carry script; if the allowlist ever adds SVG, the helper's test must
      be revisited at the same time.

### Tests for User Story 2 — M6.1 scope (REQUIRED — Constitution Principle V) ⚠️

> **NOTE: Write these tests FIRST and ensure they FAIL before implementing T164–T172.**

- [x] T159 [P] [US2] Jest unit tests for the inline-viewability helper in
      `packages/utils/src/attachment/isInlineViewableMime.test.ts` — cover every
      member of `ALLOWED_ATTACHMENT_MIME_TYPES`
      (`image/jpeg`, `image/png`, `image/webp`, `image/gif`, `application/pdf`
      → `true`), `image/svg+xml` → `false` (script vector), `text/html` →
      `false`, `application/octet-stream` → `false`, empty string → `false`;
      assert ≥ 80% line/branch coverage of the module
- [x] T160 [P] [US2] API E2E spec
      `apps/api/test/e2e/patients/attachment-view.e2e-spec.ts` proving the five
      required assertions + PHI edge cases — (1) **auth**: no/invalid token →
      401 on `GET /patients/:id/attachments/:attachmentId/view-url`; (2)
      **tenant isolation**: clinic A asking for clinic B's attachment id → 404
      AND zero `AuditLog` rows created under clinic A's `clinicId`; (3) **DTO
      validation / not-found shape**: unknown `attachmentId` → 404, unknown
      `patientId` → 404; (4) **happy path**: `200 { url, expiresInSeconds: 60 }`,
      response URL contains `X-Amz-Expires=60`, response URL is reachable and
      returns the file bytes, exactly one `AuditLog` row exists with
      `action = 'ATTACHMENT_VIEW'`, the caller's `userId` / `clinicId`,
      `resourceType = 'Attachment'`, `resourceId = <attachmentId>`, and
      `metadata` capturing `fileName` + `mimeType`; (5) **edge**: deleting the
      attachment afterwards leaves the audit row intact (no FK cascade),
      simultaneous two requests produce two audit rows (no dedupe), a
      five-second-old presigned URL still works (TTL is 60 s end-to-end)
- [x] T161 [P] [US2] Cypress spec
      `apps/web/cypress/e2e/attachment-view.cy.ts` — log in, navigate to a
      seeded patient with an existing image attachment; in the AttachmentList
      row assert the **View** button is visible (the row also still shows the
      Download button); BEFORE clicking View, spy on
      `cy.window().then((win) => cy.spy(win.URL, 'revokeObjectURL').as('revokeSpy'))`;
      click View → assert `[data-cy="attachment-viewer-modal"]` is visible and
      contains `[data-cy="attachment-viewer-iframe"]`; assert the iframe's
      `src` starts with `blob:`; close the modal (Escape and the × button each
      in a separate sub-test) → assert the modal is gone, the iframe is gone,
      AND `cy.get('@revokeSpy').should('have.been.called')`; assert the
      browser's `cy.location('pathname')` stayed at `/patients/<id>` the whole
      time (no top-level navigation); finally, for a non-viewable attachment
      MIME (seed one with `application/octet-stream` if needed, OR simply
      assert the View button is **absent** for any non-inline-viewable type),
      assert the View button does NOT render

### Pure logic — `packages/utils` (Principle II)

- [x] T162 [US2] Implement `isInlineViewableMime` in
      `packages/utils/src/attachment/isInlineViewableMime.ts` and export from
      `packages/utils/src/attachment/index.ts` plus the package barrel — pure
      function `isInlineViewableMime(mimeType: string): boolean` that returns
      `true` for `application/pdf` and any MIME starting with `image/` EXCEPT
      `image/svg+xml`; no side effects; makes T159 pass

### Shared contracts — `packages/shared` (Principle IV)

- [x] T163 [P] [US2] Add `attachmentViewUrlResponseSchema` and its inferred
      type `AttachmentViewUrlResponse` to
      `packages/shared/src/schemas/attachment.ts` — shape
      `{ url: z.string().url(), expiresInSeconds: z.literal(60) }`; verify the
      barrel `packages/shared/src/schemas/index.ts` already re-exports
      `./attachment` (it does) so the new symbols are available as
      `schemas.AttachmentViewUrlResponse`

### Data layer — `packages/db` (Principle VI)

- [x] T164 [US2] Add the `AuditAction` enum and `AuditLog` model to
      `packages/db/prisma/schema.prisma` — `AuditAction` starts with the single
      value `ATTACHMENT_VIEW` (the M6.1 scope) and includes a comment block
      reserving `ATTACHMENT_DOWNLOAD`, `SOAP_NOTE_READ`, `PATIENT_EXPORT` as
      future additions; `AuditLog` fields per `data-model.md` §AuditLog —
      `id` (cuid PK), `clinicId` (FK → Clinic), `userId` (FK → User),
      `action` (`AuditAction`), `resourceType` (`String`), `resourceId`
      (`String`, **plain — NOT a FK**, so audit rows survive target deletion),
      `metadata` (`Json?`), `createdAt`; `@@index([clinicId, createdAt])`
      and `@@index([resourceType, resourceId, createdAt])`; add back-relations
      `auditLogs AuditLog[]` to both `Clinic` and `User`
- [x] T165 [US2] Create and apply the migration via
      `pnpm --filter @clinic/db prisma migrate dev` (suggested name:
      `add_audit_log_for_phi_views`); no seed data — the table is intentionally
      empty until the first view happens
- [x] T166 [US2] Extend the tenant Prisma extension in
      `apps/api/src/common/tenant/` so `AuditLog` reads/writes auto-scope to
      the caller's `clinicId` (matches the pattern used for `Patient`,
      `Attachment`, `SoapNote`); write a focused tenant-extension test that
      proves a clinic A `auditLog.findMany()` returns zero of clinic B's rows

### API — `apps/api/src/common/audit` (Principles II, III, VI)

- [x] T167 [US2] `AuditService` in
      `apps/api/src/common/audit/audit.service.ts` — exactly one method in
      M6.1: `recordAttachmentView({ attachmentId, fileName, mimeType,
ipAddress?, userAgent? })`; resolves `clinicId` + `userId` from
      `TenantContext`; inserts the row synchronously; throws on failure (no
      retry, no fire-and-forget); no inline branching. `AuditModule` exports
      `AuditService` and is imported by `PatientModule`. **Do NOT** add a
      generic `record(action, ...)` method — narrow methods per action keep
      call sites obvious (Principle III)
- [x] T168 [US2] Add `createViewUrl(storageKey)` to
      `apps/api/src/common/storage/storage.service.ts` — sibling to
      `createDownloadUrl` but with `VIEW_URL_TTL_SECONDS = 60` and **no**
      `extraQueryParams` (absence of `response-content-disposition` is what
      makes the browser render inline). Do not touch the existing 300 s
      `DOWNLOAD_URL_TTL_SECONDS`

### API — `apps/api/src/patients` (Principles II, III, VI)

- [x] T169 [US2] Add `createAttachmentViewUrl(patientId, attachmentId,
request)` to `PatientService` — `findOrThrow(patientId)`, tenant-scoped
      `attachment.findFirst({ where: { id: attachmentId, patientId } })` (404
      if missing), then **AUDIT FIRST** via
      `auditService.recordAttachmentView(...)`, then mint the URL via
      `storage.createViewUrl(...)`; return
      `{ url, expiresInSeconds: 60 }`. The audit-before-mint order is the
      contract: a 200 response must always imply a logged access (a failed
      audit aborts the request)
- [x] T170 [US2] Add the controller route in `PatientController` —
      `@Get(':id/attachments/:attachmentId/view-url')`,
      `getAttachmentViewUrl(@Param('id') id, @Param('attachmentId')
attachmentId, @Req() req)`; routing + DTO binding + Swagger
      decorator ONLY — delegates to the service with
      `{ ipAddress: req.ip, userAgent: req.headers['user-agent'] }`. Register
      `AuditModule` in `PatientModule`'s `imports` array

### Frontend — secure viewer (Principle VII)

- [x] T171 [US2] React Query hook in
      `apps/web/src/features/patients/api/useAttachmentViewUrl.ts` —
      `useAttachmentViewUrl(patientId, attachmentId, enabled)` calling
      `fetchWithAuth<schemas.AttachmentViewUrlResponse>(\`/patients/${'$'}{patientId}/attachments/${'$'}{attachmentId}/view-url\`)`;
must set `gcTime: 0`, `staleTime: 0`, `retry: false` (a failed audit must
      surface, never silently retry)
- [x] T172 [P] [US2] `useObjectUrlForBlob(blob: Blob | null)` hook in
      `apps/web/src/lib/useObjectUrlForBlob.ts` — `useEffect` calls
      `URL.createObjectURL(blob)` on the first non-null blob and
      `URL.revokeObjectURL(url)` in the cleanup; explicitly typed; no `any`
- [x] T173 [US2] `AttachmentViewerModal` client component in
      `apps/web/src/features/patients/components/AttachmentViewerModal/AttachmentViewerModal.tsx`
      with co-located `AttachmentViewerModal.module.css` — uses the T171 hook
      to fetch the short-lived URL, `fetch()` into a `Blob` (with an
      `AbortController` for the cleanup case), the T172 hook to get a
      revokable object URL, and renders a native `<dialog>` containing an
      `<iframe src={objectUrl} sandbox="allow-same-origin"
referrerPolicy="no-referrer">`; opens via `dlg.showModal()`; closes on
      Escape, backdrop, and the × button — every close path calls the `onClose`
      prop so the parent unmounts the component (which triggers blob release
      and `URL.revokeObjectURL`); `data-cy="attachment-viewer-modal"` and
      `data-cy="attachment-viewer-iframe"` for Cypress
- [x] T174 [US2] Extend
      `apps/web/src/features/patients/components/AttachmentList/AttachmentList.tsx`
      — import `isInlineViewableMime` from `@clinic/utils`; track
      `viewingAttachment: schemas.AttachmentResponse | null` in `useState`;
      render a **View** button BEFORE the existing **Download** button, only
      when `isInlineViewableMime(att.mimeType)`; click sets `viewingAttachment`;
      at the bottom of the JSX render
      `viewingAttachment && <AttachmentViewerModal patientId={patientId}
attachment={viewingAttachment} onClose={() => setViewingAttachment(null)} />`.
      The existing Download button + handler are unchanged

### Verification (Constitution V — milestone Definition of Done)

- [x] T175 [US2] Run `pnpm turbo run typecheck` — zero errors; confirm no
      `any` and no type casts were introduced
- [x] T176 [US2] Run `pnpm turbo run test` — the
      `packages/utils/src/attachment/isInlineViewableMime.test.ts` suite is
      green (16/16) and `packages/utils` coverage stays ≥ 80% (91.77%)
- [x] T177 [US2] Run `pnpm --filter api test:e2e` —
      `attachment-view.e2e-spec.ts` green with all five required assertions
      and the cross-clinic + audit-row-survives-deletion + TTL edge cases
      (9/9); 130/130 API E2E suite green
- [x] T178 [US2] Run `pnpm --filter web test:e2e` —
      `attachment-view.cy.ts` is green (2/2; opens modal + revoke on close,
      backdrop close + revoke); the Escape sub-test was reframed as a
      backdrop-click test because native `<dialog>` Escape is a browser
      top-layer behavior synthesized Cypress events don't trigger
- [x] T179 [US2] Run `pnpm turbo run build` — production build succeeds with
      no Webpack / server-client-boundary errors (the constitution v1.1.0
      final gate). Fix required: `@clinic/utils/attachment` subpath import in
      `AttachmentList.tsx` (the root barrel pulls `node:crypto` via
      `storage/`); `packages/utils/package.json` extended with `./attachment`
      exports entry
- [x] T180 [US2] Follow-up grep —
      `git grep -nE "window\\.location\\.href|<a [^>]*href=\\\"[^\"]*X-Amz-"`
      under `apps/web/src/features/patients/components/AttachmentList/` and
      `AttachmentViewerModal/` returns ZERO matches (the viewer flow must
      never assign a presigned URL to `window.location` or render it on an
      anchor — both would leak the URL into history); the existing
      `triggerDownload` for the download button is the ONLY allowed
      `window.location.href` site in attachment code, and lives in the
      AttachmentList row's download handler (out of scope of the grep above)

**Checkpoint**: PHI attachments can be previewed inline through a modal that
never exposes the underlying storage URL to history or to a new tab; every view
is logged in `AuditLog` before the URL is minted; the `Blob` is dropped and the
object URL revoked on modal close.

### Dependencies within Milestone 6.1

- T157–T158 (setup / verification) → first.
- T159–T161 (tests) are written next and must FAIL before T162–T174.
- T162 (helper) blocks T174 (AttachmentList button gating); verified by T159 / T176.
- T163 (Zod schema) blocks T171 (hook) — types must exist before the hook
  references them.
- T164 (Prisma model) blocks T165 (migration) and T166 (tenant extension).
- T166 (tenant extension) blocks T167 (`AuditService`); T167 + T168 block T169
  (`PatientService` method); T169 blocks T170 (controller).
- T170 (controller) blocks T171 (React Query hook) — endpoint must exist.
- T171 + T172 (hooks) block T173 (modal); T173 blocks T174 (AttachmentList
  extension).
- T175–T180 (verification) run after T174.

### Parallel execution — Milestone 6.1

#### After T158 (tests)

```text
T159  isInlineViewableMime.test.ts     — packages/utils/src/attachment/
T160  attachment-view.e2e-spec.ts      — apps/api/test/e2e/patients/
T161  attachment-view.cy.ts            — apps/web/cypress/e2e/
```

#### After T170 (API live)

```text
T171  useAttachmentViewUrl.ts          — apps/web/src/features/patients/api/
T172  useObjectUrlForBlob.ts           — apps/web/src/lib/
```

## Phase 7.2: Milestone 7 — Internationalization (i18n) & RTL Infrastructure (foundation for every UI surface in M8–M12)

**Goal**: Establish multi-language + RTL infrastructure BEFORE the dashboard
ships, so subsequent milestones add translation keys + logical CSS as they
build instead of being retro-refactored later. Install `next-intl`, model
Hebrew (default, RTL) and English (LTR), drive `<html lang dir>` from the
active locale, refactor today's surfaces (Login, Patient List, Calendar,
Patient Profile, plus global chrome and the marketing homepage) into
translation keys, sweep CSS Modules for logical properties, ship an
accessible language switcher.

**Detailed design**: see [`plan.md`](./plan.md) "Addendum: Milestone 7 —
Internationalization (i18n) & RTL Infrastructure". No new functional
requirements; this is infrastructure that surfaces the spec's existing
target-market assumption ("Hebrew-speaking independent clinic practitioners").
See also [`contracts/i18n.md`](./contracts/i18n.md) for the canonical
locale-routing + `dir` contract.

**Independent Test**: An unauthenticated visitor loads `/` and sees the
pastel marketing homepage in Hebrew with `<html lang="he" dir="rtl">` — the
SiteHeader's "Sign in" button and the language-switcher land on the visual
left (mirrored), the hero text reads right-to-left; the visitor clicks the
language switcher, picks English, lands on `/en` with `<html lang="en"
dir="ltr">` and every visible label in English, with chrome positions
mirrored to LTR. A returning practitioner with `NEXT_LOCALE=en` cookie set
visits `/dashboard` and is redirected to `/en/dashboard` automatically.
Logging in (`/en/login`) and reaching `/en/dashboard` works end to end, and
the existing M3 / M5 / M6 surfaces (Patient List at `/en/patients`, Calendar
at `/en/calendar`, Patient Profile at `/en/patients/[id]`) render fully in
English without overlapping or clipped layout in either dir mode. Clearing
the cookie and reloading falls back through `Accept-Language` to the default
Hebrew.

**Depends on**: M0 (Next.js App Router scaffold), M1 (auth middleware
pattern), M2 (`SiteHeader` chrome where the `LanguageSwitcher` mounts), M3
(patient list / form / profile), M5 (calendar + `AppointmentModal`), M6
(`SoapNoteForm` / `SoapNoteList` / `AttachmentList` / `PatientAppointmentHistory`
/ flattened routes constants in `apps/web/src/lib/routes.ts`), M6.1
(`AttachmentViewerModal`). **Blocks**: M8 (Dashboard) — and by inheritance
every subsequent milestone (M9–M12) which builds on M7's translation-key +
logical-CSS conventions.

### Constitution enforcement (applies to every task in this phase)

Same enforcement block as M6 / M6.1 (see Constitution v1.2.0). Highlights for M7:

- **Principle II — Separation of Concerns**: locale + dir resolution lives in
  `packages/utils/src/i18n/`; the `Locale` enum + label / dir maps live in
  `packages/shared/src/i18n/`. **No `t('…')` lookups inside `packages/utils`**
  — pure helpers do not depend on translation runtime. The next-intl
  middleware is composed as a thin pipe; the existing auth-guard function
  body is unchanged.
- **Principle III — SOLID & Simplicity**: ONE framework (`next-intl`) — no
  parallel `react-intl` / `i18next` / hand-rolled loader. Two locales, one
  routing strategy (`localePrefix: 'as-needed'`), one cookie. The language
  switcher is a `<select>`-pattern menu — no headless-ui dep, no popover
  library. `const` only.
- **Principle IV — Type Safety**: `Locale` is a Zod `z.enum(SUPPORTED_LOCALES)`
  whose inferred type is the only `Locale` import site-wide; `IntlMessages`
  global augmentation makes `t('…')` keys typechecked; `getDirForLocale`
  returns the literal-union `'rtl' | 'ltr'`; no `any`, no casts.
- **Principle V — Test-Backed Delivery**: T184–T187 are written FIRST and
  must FAIL before T188–T208. The constitution's "API E2E" layer is N/A —
  M7 introduces no API endpoint; verification is unit (`packages/utils`
  i18n helpers) + Cypress (three new specs + updates to every existing
  spec that asserted hardcoded labels).
- **Principle VI — Multi-Tenant Isolation**: the locale cookie is a
  per-browser preference, NOT tenant data. No backend write, no tenant
  boundary crossed. The middleware composition preserves the existing
  `/login?next=…` auth redirect (which already protects tenant-scoped
  routes); the `next=` value carries the locale prefix so users land back on
  the locale they came from after authenticating.
- **Principle VII — Component & Styling Discipline**: marketing routes stay
  Server Components and dashboard routes stay Client Components — moving
  both under `app/[locale]/` does NOT change the rendering model. **CSS
  Modules ONLY** — the layout adapts via CSS logical properties INSIDE the
  existing CSS Modules; the user-brief mention of "Tailwind logical
  properties" is interpreted as "CSS logical properties" and Tailwind is
  NOT introduced (the constitution forbids it). `LanguageSwitcher` is one
  component / one file with co-located `LanguageSwitcher.module.css`.

### Story setup

- [x] T181 [US-i18n] Confirm the new dependency surface — **only**
      `next-intl` is added (in `apps/web/package.json`). No `@formatjs/*`
      add-ons (next-intl ships its own locale matcher), no `react-intl`,
      no `i18next` family, no Tailwind. The backend (`apps/api`) and the
      shared packages (`packages/{db,shared,utils,ui,config}`) gain no new
      runtime deps in M7; `packages/shared` gains pure constants only.
- [x] T182 [US-i18n] Document the locale model in
      `packages/shared/src/i18n/locales.ts` (created in T189) as the single
      source of truth for `SUPPORTED_LOCALES`, `DEFAULT_LOCALE`,
      `LOCALE_TO_DIR`, and `LOCALE_LABELS`; verify the existing
      `apps/web/src/lib/routes.ts` (M6) does NOT hardcode any path that
      conflicts with the new `[locale]` segment — its `APP_ROUTE_SEGMENTS`
      describes path SHAPES that the next-intl middleware will rewrite, so
      no change to the route constants is required.
- [x] T183 [US-i18n] Audit the existing CSS Modules under
      `apps/web/src/` for directional-property usage that the T200 sweep
      will need to convert: run
      `git grep -nE "(margin-(left|right)|padding-(left|right)|border-(left|right)|float:\\s*(left|right)|text-align:\\s*(left|right)|^\\s*(left|right):)" apps/web/src/`
      and record the file list as the input to T200. This audit task only
      enumerates — the actual rewrites happen in T200 after the test specs
      are landed and confirmed red.

### Tests for User Story i18n — M7 scope (REQUIRED — Constitution Principle V) ⚠️

> **NOTE: Write these specs FIRST and confirm they FAIL before implementing T188–T208.**

- [x] T184 [P] [US-i18n] Jest unit tests for the pure i18n helpers in
      `packages/utils/src/i18n/i18n.test.ts` — cover `getDirForLocale('he')
  === 'rtl'`, `getDirForLocale('en') === 'ltr'`, an unrecognized locale
      falls back to the default's direction; `isSupportedLocale('he' |
  'en')` returns `true`, any other input (including empty string, an
      unknown ISO code like `'fr'`, and a non-string `unknown` narrowed in)
      returns `false`; `resolveLocaleFromHeader('he, en;q=0.9')` returns
      `'he'`, `resolveLocaleFromHeader('fr-FR, en;q=0.9, he;q=0.5')` returns
      `'en'` (best match against `SUPPORTED_LOCALES`),
      `resolveLocaleFromHeader('')` returns `'he'` (default); assert ≥ 80%
      line / branch coverage of the module
- [x] T185 [P] [US-i18n] Cypress spec
      `apps/web/cypress/e2e/language-switch.cy.ts` — visit `/`, assert
      `cy.document().its('documentElement').should('have.attr', 'lang',
  'he').and('have.attr', 'dir', 'rtl')`; assert the visible
      `SiteHeader` "Sign in" label reads the Hebrew translation
      (sourced from `he.json` via `cy.fixture` so the assertion is
      key-driven, not literal-driven); click the `LanguageSwitcher`,
      pick English; assert the URL is now `/en`, `<html lang="en"
  dir="ltr">`, and the "Sign in" label reads the English value from
      `en.json`. Switch back — URL becomes `/`. Reload — locale persists
      via cookie
- [x] T186 [P] [US-i18n] Cypress spec
      `apps/web/cypress/e2e/rtl-layout.cy.ts` — log in as the seeded demo
      practitioner (default he/rtl); for the `SiteHeader`, the
      authenticated patient table, the calendar week view, the open
      `AppointmentModal`, and the open `AttachmentViewerModal`, assert in
      RTL: (a) no horizontal page scroll exists
      (`cy.window().its('document.body.scrollWidth').should('eq',
  <window.innerWidth>)`), (b) the `SiteHeader` logo lands on the visual
      right and the avatar on the visual left (assert via
      `getBoundingClientRect().x` thresholds), (c) the `GlobalPatientSearch`
      listbox opens beneath the input within the viewport (no overflow),
      (d) the `AppointmentModal` close-button mirrors to the visual left.
      Switch to en/ltr, assert each of the same items in the mirrored
      position. The spec is visual-behavior-only — no snapshot assertions
- [x] T187 [P] [US-i18n] Cypress spec
      `apps/web/cypress/e2e/locale-persistence.cy.ts` — visit `/`, switch
      to English; navigate to `/en/login` via the header link, log in,
      assert the landing route is `/en/dashboard`; reload — locale
      persists; `cy.clearCookie('NEXT_LOCALE')` and visit `/dashboard`,
      assert the user is now served the Hebrew default (cookie cleared,
      `Accept-Language` chain falls back to default `he`). Then update
      every existing Cypress spec that asserted hardcoded English labels —
      `marketing-homepage.cy.ts`, `global-header.cy.ts`, `smoke.cy.ts`,
      `signup-login.cy.ts`, `patients-crud.cy.ts`,
      `calendar-renders.cy.ts`, `appointment-lifecycle.cy.ts`,
      `new-patient-and-appointment.cy.ts`,
      `existing-patient-appointment.cy.ts`, `soap-note-form.cy.ts`,
      `global-patient-search.cy.ts`, `routing-flattening.cy.ts`,
      `attachment-view.cy.ts` — to drive their label assertions from
      `cy.fixture('messages/he.json')` (or `en.json` when the spec
      deliberately switches), so the M7 refactor cannot silently break any
      existing flow; each updated spec stays in the same file, no new
      filenames

### Pure logic — `packages/utils` (Principle II)

- [x] T188 [US-i18n] Implement the pure i18n helpers in
      `packages/utils/src/i18n/i18n.ts` and export from
      `packages/utils/src/i18n/index.ts` plus the package barrel —
      `getDirForLocale(locale: Locale): 'rtl' | 'ltr'` (a literal-union
      return, NOT `string`), `isSupportedLocale(value: unknown): value is
  Locale` (typeguard via `LocaleSchema.safeParse`),
      `resolveLocaleFromHeader(accept: string | null | undefined,
  supported = SUPPORTED_LOCALES, fallback = DEFAULT_LOCALE): Locale`
      (parses an `Accept-Language` value and picks the highest-q match in
      `supported`; an empty/unparseable header returns `fallback`); pure
      functions, no side effects; makes T184 pass. Imports `Locale`,
      `SUPPORTED_LOCALES`, `LOCALE_TO_DIR` from `packages/shared`

### Shared contracts — `packages/shared` (Principle IV)

- [x] T189 [P] [US-i18n] Add the locale constants module in
      `packages/shared/src/i18n/locales.ts` —
      `SUPPORTED_LOCALES = ['he', 'en'] as const`,
      `DEFAULT_LOCALE = 'he' as const`,
      `LocaleSchema = z.enum(SUPPORTED_LOCALES)`,
      `type Locale = z.infer<typeof LocaleSchema>`,
      `LOCALE_TO_DIR = { he: 'rtl', en: 'ltr' } as const`,
      `type Dir = (typeof LOCALE_TO_DIR)[Locale]`,
      `LOCALE_LABELS: Record<Locale, string> = { he: 'עברית', en:
  'English' }`; update `packages/shared/src/index.ts` barrel to
      re-export `./i18n/locales` so consumers do
      `import { Locale, LOCALE_TO_DIR } from '@clinic/shared'`. No
      `any`, no casts — `LocaleSchema` is the single source of truth

### Frontend — `apps/web` install + config (Principle II / III)

- [x] T190 [US-i18n] Install `next-intl` in `apps/web` —
      `pnpm --filter web add next-intl`; confirm the version is the latest
      stable App-Router-compatible release; confirm the install does NOT
      transitively pull `node:crypto` or any other server-only module into
      the client bundle (the M6.1 build gate caught this for
      `packages/utils/storage`; we pre-check it here by inspecting the
      generated `pnpm-lock.yaml` and the build output in T212)
- [x] T191 [US-i18n] `apps/web/src/i18n/request.ts` — next-intl's
      `getRequestConfig` factory. Receives the candidate locale from the
      route segment / cookie / header chain, runs it through
      `LocaleSchema.parse` from `@clinic/shared` (an invalid candidate
      throws and next-intl serves the default), dynamically imports
      `../../messages/${locale}.json` as the messages bundle, and returns
      `{ locale, messages }`. One file, no inline parsing logic — schema
      validation is via `LocaleSchema`
- [x] T192 [US-i18n] `apps/web/src/i18n/routing.ts` — `defineRouting({
  locales: SUPPORTED_LOCALES, defaultLocale: DEFAULT_LOCALE,
  localePrefix: 'as-needed' })`; export the `routing` object PLUS the
      typed locale-aware navigation helpers `({ Link, redirect, usePathname,
  useRouter, getPathname } = createNavigation(routing))` for use by
      every client component; do NOT export the raw `string`-typed
      `next/link` from this module. Constants are pulled from `@clinic/shared`
- [x] T193 [US-i18n] Update `apps/web/next.config.mjs` to register the
      next-intl plugin —
      `import createNextIntlPlugin from 'next-intl/plugin'; const withNextIntl =
  createNextIntlPlugin('./src/i18n/request.ts'); export default
  withNextIntl(<existing config>)`; verify the existing
      `experimental` / `images` / etc. config remains intact (no other
      config field changes)
- [x] T194 [US-i18n] Update `apps/web/src/middleware.ts` to compose
      next-intl's locale middleware with the existing auth guard — extract
      the existing auth-guard body into `middleware-auth.ts` as a named
      function (no behavior change); the new top-level `middleware` calls
      `createIntlMiddleware(routing)` first; if intl returns a redirect /
      rewrite (`status >= 300 && < 400`), return it directly; otherwise
      delegate to the auth guard with the (now locale-stripped) request.
      Extend `config.matcher` to cover both prefixed and unprefixed
      variants of every existing protected path — derived from
      `APP_ROUTE_SEGMENTS` (M6) and `GUEST_PATHS` (M6), NOT hardcoded
      strings. The `/login?next=…` redirect MUST preserve the locale
      prefix on the `next=` value so post-login the user lands back on
      the same locale's route

### Translation dictionaries — `apps/web/messages` (Principle V — authoritative he set)

- [x] T195 [P] [US-i18n] `apps/web/messages/he.json` — authoritative key
      set covering every UI surface refactored in T203–T208: `common.*`
      (`save`, `cancel`, `delete`, `edit`, `loading`, `retry`, `confirm`,
      `back`), `auth.login.*` (full Login form labels + error messages),
      `auth.signup.*`, `auth.forgotPassword.*`, `patients.list.*`
      (`title`, `search.placeholder`, `add`, `empty`, `columns.firstName`,
      `columns.lastName`, `columns.phone`, `columns.email`,
      `columns.createdAt`), `patients.form.*`, `patients.profile.*`
      (`title`, `history.title`, `history.empty`, `soap.title`,
      `soap.empty`, `soap.addForAppointment`, `soap.addUnlinked`,
      `attachments.title`, `attachments.empty`, `attachments.upload`,
      `attachments.view`, `attachments.download`), `calendar.*` (`title`,
      `weekView`, `dayView`, `today`, `previous`, `next`), `appointments.*`
      (`modal.title.create`, `modal.title.edit`, `field.patient`,
      `field.treatmentType`, `field.startsAt`, `field.duration`,
      `field.notes`, `field.status`, `status.scheduled`, `status.confirmed`,
      `status.completed`, `status.cancelled`, `status.noShow`,
      `recurrence.toggle`, `errors.doubleBooking`,
      `errors.invalidTransition`), `marketing.hero.*`,
      `marketing.feature.*.title` / `.description`, `header.signIn`,
      `header.menu.profile`, `header.menu.settings`, `header.menu.signOut`,
      `languageSwitcher.label`, `languageSwitcher.locales.he` (`'עברית'`),
      `languageSwitcher.locales.en` (`'English'`). Hebrew is the
      authoritative key set — every leaf path here must exist in
      `en.json` (T196), and the M7 verification grep (T213) treats
      `he.json` as the schema
- [x] T196 [P] [US-i18n] `apps/web/messages/en.json` — English mirror of
      every leaf path in `he.json` (T195). Same JSON tree shape, English
      copy. A leaf path that exists in `he.json` but NOT in `en.json` is a
      typecheck failure (T197's `IntlMessages` augmentation makes this
      true) AND a grep-time failure (T213)
- [x] T197 [US-i18n] Add the typed `IntlMessages` augmentation in
      `apps/web/src/global.d.ts` — `type Messages = typeof import('../messages/he.json'); declare
  global { interface IntlMessages extends Messages {} } export {};` —
      so `useTranslations('patients.list')` typechecks every key argument
      against the `he.json` schema and a typo (e.g. `t('titel')`) fails
      `pnpm turbo run typecheck`. Verify `apps/web/tsconfig.json` already
      includes `global.d.ts` (it should, via the default `include`
      pattern)

### Frontend — App Router structure & layout (Principle VII)

- [x] T198 [US-i18n] Move `apps/web/src/app/(marketing)/` and
      `apps/web/src/app/(app)/` under a new `apps/web/src/app/[locale]/`
      segment so the final tree is
      `app/[locale]/(marketing)/page.tsx`,
      `app/[locale]/(app)/dashboard/page.tsx`, etc. Add
      `app/[locale]/layout.tsx` as the new outer layout (the existing
      `app/layout.tsx` becomes the very outermost shell with `QueryProvider`
      from M2 and no `<html>` tags; the `<html>` tag moves into
      `[locale]/layout.tsx`). Add a `generateStaticParams` export to
      `[locale]/layout.tsx` returning
      `SUPPORTED_LOCALES.map((locale) => ({ locale }))`. All co-located
      `*PageClient.tsx` / `*.module.css` files move with their `page.tsx`
      — no inline rename
- [x] T199 [US-i18n] In `apps/web/src/app/[locale]/layout.tsx`, set
      `<html lang={locale} dir={LOCALE_TO_DIR[locale]}>` (constants from
      `@clinic/shared`) and wrap `{children}` in
      `<NextIntlClientProvider locale={locale} messages={messages}>` (the
      messages are loaded by `request.ts` — T191 — and provided here);
      keep the existing M2 `<SiteHeader />` mount but wrap the chrome with
      `NextIntlClientProvider` so client components downstream can call
      `useTranslations`. No imperative `documentElement.setAttribute`
      anywhere

### Frontend — CSS logical-properties sweep (Principle II / VII)

- [x] T200 [US-i18n] Sweep every `apps/web/src/**/*.module.css`
      enumerated in T183 and replace directional values with logical
      equivalents per the substitution table in
      [`plan.md`](./plan.md) §M7 Substitution Map — `margin-left/right →
  margin-inline-start/end`, `padding-left/right →
  padding-inline-start/end`, `border-left/right →
  border-inline-start/end`, `border-top-left-radius →
  border-start-start-radius` (and three more corners),
      `left:/right: → inset-inline-start/end`, `text-align: left/right →
  text-align: start/end`, `float: left/right → float:
  inline-start/inline-end`. Vertical / block-axis properties are
      untouched. Any property that MUST stay physical (decorative
      `box-shadow` offset, animation pivot, marketing-hero
      `linear-gradient(to right, …)`) carries a `/* physical, intentional
  */` comment — the T213 grep allowlists comments. No new `*.module.css`
      file is introduced

### Frontend — `LanguageSwitcher` component (Principle VII)

- [x] T201 [US-i18n] `LanguageSwitcher` client component in
      `apps/web/src/components/LanguageSwitcher/LanguageSwitcher.tsx` +
      co-located `LanguageSwitcher.module.css` — `"use client"`; renders a
      combobox-style `<button aria-haspopup="listbox" aria-expanded={…}>`
      labeled with `LOCALE_LABELS[currentLocale]` and a `<ul role="listbox">`
      listing `SUPPORTED_LOCALES.map(...)`; on selection, calls
      `next-intl`'s typed `useRouter().replace(pathname, { locale })` so
      the URL prefix flips, the `NEXT_LOCALE` cookie is set, and `<html
  lang dir>` updates on the next render via T199. Closes on Escape, on
      outside click, and on selection; tracks `activeIndex` with
      ArrowUp / ArrowDown / Enter. `data-cy="language-switcher"` /
      `data-cy="language-switcher-option-he"` / `…-en`. One component per
      file, CSS Modules + logical properties only
- [x] T202 [US-i18n] Mount `<LanguageSwitcher />` inside
      `apps/web/src/components/SiteHeader/SiteHeader.tsx` between the
      `<nav>` and the existing auth-aware action slot — visible for both
      visitors and authenticated practitioners (locale is a
      browser-preference, not auth-gated, so the visitor-mode header also
      offers it). Wire through `useTranslations('header')` to populate the
      switcher's `aria-label` and existing chrome labels (do NOT duplicate
      label strings from T201)

### Frontend — component refactor sweep (extract English literals → translation keys) (Principle II / IV)

- [x] T203 [P] [US-i18n] Refactor Login + Signup + Forgot-Password pages
      and their co-located `*PageClient` + form components — every visible
      label, placeholder, button caption, and inline validation error is
      sourced from `useTranslations('auth.login' | 'auth.signup' |
  'auth.forgotPassword')`. The error-message mapping `errorCode →
  translationKey` lives in a small pure helper in
      `apps/web/src/features/auth/lib/translateAuthError.ts` (NOT inline
      in the page) — error codes already exist in the API contract
- [x] T204 [P] [US-i18n] Refactor the Patient List feature —
      `PatientsPageClient.tsx`, `PatientTable.tsx`, `PatientSearch.tsx`,
      `PatientForm.tsx`, `NewPatientPageClient.tsx` — every literal becomes
      `t(...)` against `patients.list` / `patients.form` keys. The phone
      / email validation error mapping stays in the existing pure utility;
      only the rendered string changes
- [x] T205 [P] [US-i18n] Refactor the Calendar feature —
      `CalendarPageClient.tsx`, `CalendarView.tsx`, `CalendarEventBlock.tsx`,
      `TreatmentTypeForm.tsx`, `TreatmentTypeList.tsx`, `AppointmentModal.tsx`,
      `PatientPicker.tsx`, `AppointmentStatusControl.tsx` — every literal
      becomes `t(...)` against `calendar.*` / `appointments.*`. Pass the
      active locale to FullCalendar via its `locale` config option so
      day / month names render in the user's language and its built-in
      `direction` config aligns with `<html dir>`. Status tag labels read
      from `appointments.status.*` keys
- [x] T206 [P] [US-i18n] Refactor the Patient Profile feature —
      `PatientDetailPageClient.tsx`, `PatientProfile.tsx`,
      `PatientAppointmentHistory.tsx`, `AttachmentList.tsx`,
      `AttachmentUploader.tsx`, `AttachmentViewerModal.tsx`,
      `SoapNoteList.tsx`, `SoapNoteForm.tsx`, `SoapNoteItem.tsx` — every
      literal becomes `t(...)` against `patients.profile.*` keys; date /
      time formatting in `PatientAppointmentHistory` flows through
      `useFormatter().dateTime(...)` so the locale's `Intl.DateTimeFormat`
      defaults apply
- [x] T207 [P] [US-i18n] Refactor the global authenticated chrome —
      `SiteHeader.tsx`, `SiteFooter.tsx`, `UserMenu.tsx`, `Avatar.tsx`
      (alt text), `Logo.tsx` (alt / aria-label), `GlobalPatientSearch.tsx`,
      `GlobalPatientSearchResults.tsx` — labels from `header.*` and
      `common.*` keys
- [x] T208 [P] [US-i18n] Refactor the marketing surface —
      `Hero.tsx`, `FeatureCard.tsx`, `FeatureGrid.tsx`,
      `apps/web/src/features/marketing/content.ts` — replace the
      hardcoded English copy in `content.ts` with keys that map into
      `marketing.*`; the content module exports the _key list_, and the
      components call `t(key)` at render time. This preserves the existing
      "content module owns the list, components render it" split while
      moving the strings into the dictionaries

### Verification (Constitution V — milestone Definition of Done)

- [x] T209 [US-i18n] Run `pnpm turbo run typecheck` — zero errors; confirm
      no `any`, no `as` casts were introduced. Typed `IntlMessages`
      (T197) catches typos in `t('…')` keys at typecheck time — a missing
      key MUST fail this gate
- [x] T210 [US-i18n] Run `pnpm turbo run test` — the
      `packages/utils/src/i18n/i18n.test.ts` suite is green and
      `packages/utils` coverage stays ≥ 80%
- [x] T211 [US-i18n] Run `pnpm --filter web test:e2e` — the three new
      Cypress specs (`language-switch.cy.ts`, `rtl-layout.cy.ts`,
      `locale-persistence.cy.ts`) are green AND every existing Cypress
      spec rewired in T187 stays green
- [x] T212 [US-i18n] Run `pnpm turbo run build` — production build
      succeeds with no Webpack / server-client-boundary errors (the
      constitution v1.1.0 final gate). The next-intl plugin emits its
      message manifest, the `[locale]` segment generates static params
      from `SUPPORTED_LOCALES`, and the next-intl bundle does NOT pull
      `node:*` modules into the client (if it does — same remedy as M6.1's
      `packages/utils/storage` subpath split)
- [x] T213 [US-i18n] Follow-up greps — TWO grep audits must each return
      ZERO matches: 1. Directional CSS:
      `git grep -nE "(margin-(left|right)|padding-(left|right)|border-(left|right)|float:\\s*(left|right)|text-align:\\s*(left|right)|^\\s*(left|right):)" apps/web/src/`
      excluding lines that contain `/* physical, intentional */`
      (allowlisted per the substitution map's intentional retentions). 2. English literal sweep:
      `git grep -nE "(>([A-Z][a-z]+ ){2,}[A-Z][a-z]+<|>[A-Z][a-z]+\\s+[a-z]+<)" apps/web/src/features/{auth,patients,calendar,appointments,soap-notes,marketing}/ apps/web/src/components/{SiteHeader,SiteFooter,UserMenu,GlobalPatientSearch,GlobalPatientSearchResults,LanguageSwitcher}/`
      — any TSX literal that looks like a multi-word English phrase
      inside JSX is a missed refactor. Allowed exceptions: ARIA
      test-ids (`data-cy="…"`), CSS-Module class names, the
      `LanguageSwitcher` option labels (which are intentionally the
      literal language names from `LOCALE_LABELS`)

**Checkpoint**: the entire authenticated and marketing UI surfaces in Hebrew
(default) with `<html lang="he" dir="rtl">`, every literal label sourced
from `messages/he.json`, every CSS Module using logical properties; the
`LanguageSwitcher` flips to English and the same surfaces re-render under
`/en/...` with `<html lang="en" dir="ltr">`; layout integrity is preserved
in both directions; the locale persists across reloads via the
`NEXT_LOCALE` cookie. M8 (Dashboard) can now build with translation keys
from day one.

### Dependencies within Milestone 7

- T181–T183 (setup / audit) → first.
- T184–T187 (tests) are written next and must FAIL before T188–T208.
- T188 (utils helpers) makes T184 pass and is consumed by T194
  (middleware) + T199 (`<html lang dir>` setter).
- T189 (shared `Locale` constants) blocks T188 (utils consume the
  constants), T191 (request config consumes `LocaleSchema`), T192
  (routing consumes constants), T194 (middleware matcher derives from
  `SUPPORTED_LOCALES`), T199 (layout reads `LOCALE_TO_DIR`).
- T190 (install next-intl) blocks T191–T194 (every file that imports it).
- T191 + T192 (next-intl request + routing) block T193 (next.config
  plugin) and T194 (middleware).
- T193 + T194 (config + middleware) block T198 (`[locale]` segment move
  — the build needs to resolve before the move is meaningful).
- T195 (he.json) is authoritative and blocks T196 (en.json mirror) and
  T197 (`IntlMessages` augmentation imports `he.json`'s type).
- T197 (typed messages) blocks T203–T208 (every refactor relies on
  `t('…')` keys being typechecked).
- T198 (route-group move) blocks T199 (new `[locale]` layout) and T200
  (the CSS sweep operates on the moved file paths — but file paths
  inside `apps/web/src/` don't change, only the route segment, so the
  ordering is logical not strict).
- T199 (layout + `dir`) blocks T201 (the switcher relies on the layout
  reading `dir` from the locale) and T202 (mount in header).
- T201 (switcher) blocks T202 (mount).
- T200 (CSS sweep) and T203–T208 (label refactor sweeps) are independent
  of each other but BOTH must land before T211 (Cypress) can pass.
- T209–T213 (verification) run after T208.

### Parallel execution — Milestone 7

#### After T183 (tests)

```text
T184  Jest i18n utils tests              — packages/utils/src/i18n/i18n.test.ts
T185  Cypress language-switch.cy.ts       — apps/web/cypress/e2e/
T186  Cypress rtl-layout.cy.ts            — apps/web/cypress/e2e/
T187  Cypress locale-persistence + spec rewrites — apps/web/cypress/e2e/
```

#### After T194 (middleware live) + T197 (typed messages)

```text
T203  Refactor Login / Signup / Forgot-Password — apps/web/src/app/[locale]/(auth)/
T204  Refactor Patient List              — apps/web/src/features/patients/
T205  Refactor Calendar + Appointments    — apps/web/src/features/{calendar,appointments}/
T206  Refactor Patient Profile           — apps/web/src/features/{patients/components/PatientProfile,soap-notes}/
T207  Refactor global chrome              — apps/web/src/components/{SiteHeader,SiteFooter,UserMenu,GlobalPatientSearch}/
T208  Refactor marketing                  — apps/web/src/features/marketing/
```

---

## Phase 7.3: Milestone 7.5 — Design System Foundation & UI Polish (inserted 2026-05-26 between M7 i18n and M8 Dashboard; refreshes the marketing surface + global chrome from the designer prototype before M8 lands so the dashboard inherits the final visual language)

**Goal**: Reverse-engineer `apps/web/_temp_design/prototype.jsx` +
`apps/web/_temp_design/prototype.css` into our Next.js / next-intl / CSS
Modules / one-component-per-file architecture. Extract the prototype's palette

- typography + radii + shadows + motion into the global `:root` block in
  `apps/web/src/styles/tokens.css`; load Newsreader (serif italic accent) and
  Geist (sans display) via `next/font/google`; ship a reusable
  `FadeInOnScroll` primitive (IntersectionObserver + CSS transitions, no
  animation library); rewrite the global `SiteHeader` (preserving every
  next-intl + `LanguageSwitcher` + RTL logical-property invariant from M7); and
  rewrite the marketing `Hero` + `FeatureGrid` + `FeatureCard` to match the
  prototype aesthetic. All new strings flow through `messages/{he,en}.json` —
  never as English literals. The reference prototype directory is deleted at
  the end of the milestone.

**Detailed design**: see [`plan.md`](./plan.md) "Addendum: Milestone 7.5 —
Design System Foundation & UI Polish (inserted 2026-05-26)". Carries no new
functional requirements — it is a visual / token / motion-primitive
refresh layered on the M2 marketing surface and the M6 global chrome.

**Independent test**: Visit `/` in he (DEFAULT) — see the new bone / ink /
clay palette, Newsreader italics on the hero accent word, the redesigned
grid `SiteHeader` with the desktop search pill, six feature cards (first
spanning two columns at ≥ 1024 px) revealing one-by-one as the user
scrolls. Switch to `/en` — every element mirrors correctly under
`dir="ltr"`. At mobile width (375 px) the header collapses to logo + menu
icon and the `MobileNavDrawer` opens with localized labels. Lighthouse
Performance / Accessibility / SEO on `/` and `/en` each ≥ 90 (cannot
regress the M2 99 / 100 / 100 baseline beyond a single point).

### Constitution enforcement (applies to every task in this phase)

- **Principle II (Separation of Concerns)** — no business logic / data
  fetching in components beyond view orchestration; the only "logic"
  added is the `FadeInOnScroll`'s observer wiring (component-local single
  consumer; extracted to `packages/utils/src/dom/useInView.ts` only if a
  second consumer materialises after M7.5). `FEATURE_ENTRIES` data lives
  in `apps/web/src/features/marketing/content.ts` — never inlined.
- **Principle III (SOLID & Simplicity)** — one reveal primitive. No
  parallel motion / animation library introduced. One typography family
  per role (Newsreader for serif accent, Geist for sans display). No
  theming layer beyond CSS variables. No new `useInView` abstraction
  until a second consumer asks for it.
- **Principle IV (Type Safety)** — no `any`, no `as` casts. Every new
  translation key is added to `he.json` first (the authoritative key set
  established in M7) and mirrored to `en.json`; the `IntlMessages` global
  augmentation from M7's T197 fails `pnpm turbo run typecheck` on any
  typo.
- **Principle V (Test-Backed Delivery)** — Cypress specs are written
  BEFORE the implementation and must FAIL before they pass. M7.5 adds no
  `packages/utils` code, so no Jest unit layer; the `packages/utils`
  coverage gate is unaffected. The constitution's "API E2E" layer is N/A
  (no API endpoint added).
- **Principle VII (Component & Styling Discipline)** — CSS Modules only.
  One component per file: `FadeInOnScroll`, `MobileNavDrawer`,
  `HeroComposition` each get their own `*.tsx` + co-located
  `*.module.css`. Marketing pages remain Server Components (`Hero` /
  `FeatureGrid` continue to use `getTranslations` — server-side);
  `FadeInOnScroll` is the only new `'use client'` boundary the
  marketing surface gains. ALL directional CSS uses logical properties
  (`padding-inline-{start,end}`, `margin-inline-{start,end}`,
  `inset-inline-{start,end}`, `text-align: start|end`) — the M7 rule is
  permanent and the T269 grep in M8 is broadened to cover M7.5's new
  surface as well (see T269's updated allowlist).

**No new npm dependencies** — `next/font` ships with Next.js 14, already
installed. No new Prisma model. No new backend module. No new endpoint.

### Story setup

- [x] **T214** [US-DesignSystem] Audit the existing marketing surface
      (`apps/web/src/features/marketing/`) and the global chrome
      (`apps/web/src/components/SiteHeader/`,
      `apps/web/src/components/LanguageSwitcher/`); produce a one-pager
      `phase-7.5-deltas.md` in `specs/001-clinic-management-platform/`
      that enumerates the exact files M7.5 touches, the prototype's
      visual sections that are IN scope (Hero copy + composition,
      FeatureGrid bento, SiteHeader grid + mobile drawer, LanguageSwitcher
      chip restyle, `FadeInOnScroll` primitive) and the prototype's
      visual sections that are OUT of scope this milestone (Marquee,
      Stats, HowItWorks, Quote, FooterCTA, the rotating-seal SVG embed
      logic, the parallax-on-scroll JS for the hero blobs — those layer
      in as M7.6+ if and when the product asks). Snapshot the current
      `homepage.cy.ts` / `global-header.cy.ts` selectors and visible-text
      assertions so the spec updates in T237 are targeted edits, not a
      rewrite from scratch.
- [x] **T215** [P] [US-DesignSystem] Confirm the font-loading strategy:
      `next/font/google` for Newsreader (serif accent, weights 400 / 500,
      italic) + Geist (sans display, weights 400 / 500 / 600). Record in
      `phase-7.5-deltas.md` that Newsreader covers `latin` + `latin-ext`
      subsets and Geist covers `latin` + `cyrillic` (Geist does NOT ship
      Hebrew glyphs on Google Fonts as of 2026-05 — Hebrew characters
      fall back to the existing `--font-sans` system stack via CSS
      `font-family: var(--font-sans-display), var(--font-sans)`). No
      `latin-ext` is needed for Geist body copy. Document the byte
      budget: both fonts ≤ 90 KB combined (preload `display: swap`).

### Tests for User Story M7.5 (REQUIRED — Constitution Principle V) ⚠️

> **NOTE: Write these specs FIRST and confirm they FAIL before
> implementing T221–T235.**

- [x] **T216** [P] [US-DesignSystem] Write `apps/web/cypress/e2e/design-tokens.cy.ts`
      — visits `/`, asserts
      `getComputedStyle(documentElement).getPropertyValue('--color-bone')`
      (and `--color-bone-soft`, `--color-bone-deep`, `--color-ink`,
      `--color-ink-2`, `--color-clay`, `--color-clay-deep`,
      `--color-clay-soft`, `--color-teal`, `--color-teal-deep`,
      `--color-teal-soft`, `--color-blush`, `--color-line`,
      `--color-line-soft`, `--font-serif`, `--font-sans-display`,
      `--radius-xl`, `--radius-pill`, `--shadow-lg`, `--motion-slow`) each
      resolve to a non-empty string. Guards against a tokens-file deletion
      regression and against a `next/font` mis-wire. Test must FAIL until
      T221 + T222 land.
- [x] **T217** [P] [US-DesignSystem] Write `apps/web/cypress/e2e/site-header-v2.cy.ts`
      — at desktop (1280 × 800): - Logo on the inline-start (assert via `boundingClientRect` so the
      same assertion works under both LTR and RTL). - Search pill present in the middle grid column, focuses on click,
      shows the `⌘ K` `<kbd>` hint. - Nav links render localized labels from `header.nav.*`. - `LanguageSwitcher` renders as a chip pair (two adjacent
      buttons, one with the `active` modifier class). - Sign-in button (logged out, label = `header.signIn`) or
      `UserMenu` button (logged in) on the inline-end. - At `dir="rtl"`: every position mirrors (logo on the visual right,
      UserMenu on the visual left). - At mobile (375 × 812): logo + menu icon only; tapping menu opens
      `MobileNavDrawer`; drawer body contains localized nav links, the
      language-text switcher, and the "Open dashboard" / "Sign in"
      CTAs; close button dismisses.
      Test must FAIL until T224–T227 land.
- [x] **T218** [P] [US-DesignSystem] Write `apps/web/cypress/e2e/home-hero.cy.ts`
      — visits `/`, asserts: - The new hero composition card renders
      (`[data-testid='hero-composition']` exists). - The headline contains an `<em>` accent rendered with
      `font-family` resolving to a value matching `/Newsreader/`
      (read via computed style — the next/font CSS var resolves to a
      font-family list starting with the next/font internal name). - The primary CTA button navigates to `/login` when logged out and
      to `/dashboard` when logged in (use `cy.intercept` for the auth
      check or seed via `cy.task('seed:user')`). - The proof block renders the localized rating + clinic-count
      phrase from `marketing.hero.proof.*`.
      Test must FAIL until T228–T230 land.
- [x] **T219** [P] [US-DesignSystem] Write `apps/web/cypress/e2e/feature-grid-bento.cy.ts`
      — visits `/`, asserts: - Six `[data-testid='feature-card']` elements render in
      `[data-testid='feature-grid']` (M7's count was 4; M7.5 grows it
      to 6 with the new SOAP-notes + secure-vault entries). - The first card has the wide modifier class (computed style:
      `grid-column-end - grid-column-start == 2` at the desktop
      viewport ≥ 1024 px). - Every card receives the `inView` class within 1.5 s after
      `cy.scrollTo(0, <distance to card>)`. - Hovering a card applies the lift transform
      (`transform.matrix` y-component negative by ≥ 2 px).
      Test must FAIL until T231–T233, T235 land.
- [x] **T220** [P] [US-DesignSystem] Write `apps/web/cypress/e2e/fade-in-on-scroll.cy.ts`
      — programmatically renders a fixture page with three stacked
      `<FadeInOnScroll>` blocks (route `/__cypress__/fade-fixture` mounted
      conditionally in non-prod), asserts: 1. Below-the-fold blocks start with `opacity: 0` (computed style)
      and `transform` containing `translateY`. 2. Scrolling each into view applies the `inView` class within
      100 ms and the computed `opacity` reaches `1`. 3. With `cy.window().then(w => w.matchMedia('(prefers-reduced-motion: reduce)'))`
      simulated (override `window.matchMedia` via `cy.stub`), the
      computed `transition-duration` resolves to ≤ 1 ms (the global
      `prefers-reduced-motion` rule in `globals.css` collapses
      transitions). 4. After the 2.4 s safety-net `setTimeout`, any block that never
      intersected (e.g. forced `display: none` ancestor) becomes
      visible — no flash-of-invisible-content regression beyond the
      documented safety net.
      Test must FAIL until T223 lands.

**Checkpoint**: every Cypress spec above is in the suite and FAILING. No
implementation work begins until T214–T220 land.

### Design tokens & fonts — `apps/web/src/styles/tokens.css` + `app/layout.tsx` (Principle II / VII)

- [x] **T221** [US-DesignSystem] Extend `apps/web/src/styles/tokens.css`
      with a new commented section "Phase 7.5 — Design System Foundation
      (2026-05-26)": - Surfaces: `--color-bone: #F5F1E8`, `--color-bone-soft: #FBF8F1`,
      `--color-bone-deep: #ECE6D7`. - Ink + slate ramp: `--color-ink: #1F2A33`, `--color-ink-2: #2D3A45`,
      `--color-slate-700: #3D4750`, `--color-slate-500: #6C757D`,
      `--color-slate-400: #98A0A8`, `--color-slate-300: #C7CCD1`. - Lines: `--color-line: #E5DFCF`, `--color-line-soft: #EFE9D9`. - Accents: `--color-clay: #B86F4F`, `--color-clay-deep: #9D5A3F`,
      `--color-clay-soft: #EFDBCB`, `--color-teal: #5E8F89`,
      `--color-teal-deep: #487673`, `--color-teal-soft: #D8E3E0`,
      `--color-blush: #ECD4C2`. - Radii: `--radius-xl: 1.5rem`, `--radius-pill: 999px` (extend the
      existing `--radius-sm/md/lg` triplet). - Shadow upgrade: `--shadow-lg: 0 40px 96px -32px rgb(0 0 0 / 0.22), 0 12px 32px -16px rgb(0 0 0 / 0.10)`
      (extend the existing `--shadow-sm/md` pair). - Motion: `--motion-slow: 260ms` (extend the existing
      `--motion-fast/--motion-default` pair). - Marketing aliases overridden for the new aesthetic:
      `--color-marketing-bg: var(--color-bone)`,
      `--color-marketing-surface: var(--color-bone-soft)`,
      `--color-marketing-text: var(--color-ink)`,
      `--color-marketing-text-muted: var(--color-slate-500)`.
      All existing pastel accent tokens (`--color-accent-mint`,
      `--color-accent-lavender`, `--color-accent-peach`,
      `--color-accent-blush`, `--color-accent-sky`,
      `--color-accent-sage`) are **kept** for back-compat with the
      authenticated surfaces (Avatar / Calendar event blocks / Patient
      list) — M7.5 explicitly does NOT touch authenticated-app styling.
      The `[data-theme='dark']` block at the bottom of tokens.css is
      unchanged. T216 (design-tokens.cy.ts) goes green.
- [x] **T222** [US-DesignSystem] Wire `next/font/google` in
      `apps/web/src/app/layout.tsx`: - Import `Geist` and `Newsreader` from `next/font/google`. - Configure Geist with `subsets: ['latin']`,
      `weight: ['400', '500', '600']`, `display: 'swap'`,
      `variable: '--font-sans-display'`. - Configure Newsreader with `subsets: ['latin']`,
      `weight: ['400', '500']`, `style: ['normal', 'italic']`,
      `display: 'swap'`, `variable: '--font-serif'`. - Apply `className={`${geist.variable} ${newsreader.variable}`}` to
        `<body>` (or to `<html>` inside the locale layout — pick the
        outermost element that survives `[locale]` route-segment
        switching; the M7 layout at
        `apps/web/src/app/[locale]/layout.tsx` already sets
        `<html lang dir>`, so attach the font classes on `<body>` inside
        that layout).
      - Add inside `tokens.css :root` (T221) the resolved aliases:
        `--font-sans-display: var(--next-font-sans-display)` is NOT how
        next/font works — instead reference the next/font-generated
        variable directly: in CSS Modules consume
        `font-family: var(--font-sans-display)`, which next/font
        populates onto whichever element carries the
        `${geist.variable}`className. So`tokens.css`simply documents
      that`--font-sans-display`and`--font-serif`ARE set by
     `next/font`at the body level; no`--font-sans-display: ...`      assignment goes inside`:root`. Add a `/_ set by next/font in
      app/layout.tsx _/`comment so the absence of an assignment
      reads as intentional.
    T216's`--font-serif`/`--font-sans-display` assertions go green.

### Reusable primitive — `apps/web/src/components/FadeInOnScroll/` (Principle II / VII)

- [x] **T223** [US-DesignSystem] Create
      `apps/web/src/components/FadeInOnScroll/`: - `FadeInOnScroll.tsx` — `'use client'` component, single
      component per file. Props:
      `{ children: ReactNode; delayMs?: number; as?: 'div' | 'section' | 'article' | 'span'; className?: string }`.
      Implementation: `useRef<HTMLElement>(null)`, `useState(inView)`
      initial `false`; on mount run a BCR loose-visibility check
      (`top < vh * 1.15 && bottom > -vh * 0.15` mirror of the
      prototype's fast path) — if true, `requestAnimationFrame` →
      `setInView(true)` and skip the observer; otherwise instantiate
      a one-shot `IntersectionObserver` with
      `{ rootMargin: '0px 0px -8% 0px', threshold: 0.12 }` that
      disconnects on first intersection; in parallel arm a 2.4 s
      `setTimeout` safety net that forces `setInView(true)` for
      scroll containers where IO mis-reports (the prototype's known
      edge case). Always clean up in the effect's return. - `FadeInOnScroll.module.css` — `.root` base
      `opacity: 0; transform: translateY(8px); transition: opacity var(--motion-default) ease, transform var(--motion-default) ease;`.
      `.inView` overrides
      `opacity: 1; transform: none;`. The
      `@media (prefers-reduced-motion: reduce)` rule already in
      `globals.css` collapses the transition globally — but add an
      explicit local `@media (prefers-reduced-motion: reduce)` block
      as defense-in-depth that sets `transition: none;`. - The `delayMs` prop becomes `style={{ transitionDelay: \`\${delayMs}ms\` }}`
      on the wrapper. This is the ONE place in the M7.5 diff that
      sets an inline style — it is dynamic stagger derived from a
      prop and cannot live in a CSS Module; document the exception
      in the file header (`/_ inline style: dynamic transition-delay
      from prop; cannot move to _.module.css \*/`). All static styling
      stays in the module file.
    T220 (`fade-in-on-scroll.cy.ts`) goes green.

### Header refactor — `apps/web/src/components/SiteHeader/` (Principle VII — preserves next-intl + LanguageSwitcher + RTL logical props)

- [x] **T224** [US-DesignSystem] Rewrite
      `apps/web/src/components/SiteHeader/SiteHeader.tsx` — grid layout
      modeled on the prototype (`auto minmax(0, 1fr) auto auto auto`),
      MUST preserve: - The `Link` import from `@/i18n/routing` (locale-aware routing —
      never `next/link` directly). - `useTranslations('header')` and `useTranslations('languageSwitcher')`
      for every label (no English literals). - `LanguageSwitcher` mount with `{ currentLocale, label }` —
      API unchanged (T227 restyles only). - `GlobalPatientSearch` mount when `user` is present (M6 chrome). - `UserMenu` mount when `user` is present (M6 chrome).
      Adds: - A presentational search pill (`<form role='search'>` with the
      prototype's `<Icon.Search />` SVG + a `<input>` + a `<kbd>` for
      `⌘ K`) on the desktop layout when the user is **unauthenticated**
      (decorative; the existing `GlobalPatientSearch` is the
      functional search for authenticated users and keeps its own
      slot). - A mobile-only menu-icon button (`useState(menuOpen)` toggle)
      that opens `<MobileNavDrawer />`.
      Component remains a single client component — the drawer split
      into its own file (T226) keeps "one component per file"
      compliant.
- [x] **T225** [US-DesignSystem] Rewrite
      `apps/web/src/components/SiteHeader/SiteHeader.module.css`: - `.root` sticky, `backdrop-filter: saturate(150%) blur(16px)`
      (with `-webkit-backdrop-filter:` fallback), 1 px
      `border-block-end: 1px solid var(--color-line-soft)`,
      `background: rgba(245, 241, 232, 0.75)` (the bone palette at
      75 % opacity — exact value derived from `--color-bone`). - `.inner` desktop grid
      `grid-template-columns: auto minmax(0, 1fr) auto auto auto`,
      gap `var(--space-5)`, `padding-inline: var(--space-6)`,
      max-width `var(--section-max-width)`. - `.searchPill` styled as the prototype: 42 px tall,
      `border-radius: var(--radius-pill)`, `background: var(--color-bone-soft)`,
      `border: 1px solid var(--color-line)`,
      `padding-inline-start: var(--space-4)`,
      `padding-inline-end: var(--space-2)`. - `.searchPillKbd` styled as a pill chip with `var(--color-bone-deep)`. - All directional spacing uses `padding-inline-{start,end}`,
      `margin-inline-{start,end}`, `inset-inline-{start,end}` — NEVER
      `padding-left` / `padding-right`. (Constitution VII + M7 rule —
      T241 grep enforces this.) - Responsive `@media (width <= 640px)` rule collapses the grid
      to a `flex` row (logo + menu icon).
- [x] **T226** [US-DesignSystem] Create
      `apps/web/src/components/SiteHeader/MobileNavDrawer.tsx` +
      `MobileNavDrawer.module.css`: - `'use client'` component, one component per file. Props:
      `{ open: boolean; onClose: () => void; currentLocale: Locale }`. - Renders a `<dialog>` (same pattern as `AppointmentModal` /
      `AttachmentViewerModal`) opened via the
      `useEffect(() => { if (open) ref.current?.showModal() }, [open])`
      idiom; closes on overlay click + ESC. - Body: logo + close button (label = `useTranslations('common.close')`,
      added in T234), then `nav` list of `useTranslations('header.nav.*')`
      items rendered through the locale-aware
      `Link` from `@/i18n/routing`, then a chip-variant
      `<LanguageSwitcher />` mount, then "Sign in" / "Open dashboard"
      CTAs (text from `header.signIn` / `header.cta.openDashboard`). - Slide-in transform uses CSS logical properties so the drawer
      animates from the inline-start edge in LTR and from the
      inline-end edge in RTL automatically — `.drawer { inset-inline-start: 0; transform: translateX(-100%); transition: transform var(--motion-default); } .drawer[open] { transform: translateX(0); }`. - Keyboard focus is trapped inside the open `<dialog>` (the native
      `<dialog>` element handles this for us — no `focus-trap-react`
      dep).
      T217's mobile-drawer assertions go green.
- [x] **T227** [US-DesignSystem] Restyle
      `apps/web/src/components/LanguageSwitcher/LanguageSwitcher.module.css`
      — chip-pair pattern from the prototype: a `border-radius: var(--radius-pill)`
      shell with `background: var(--color-bone-deep)` and
      `padding: 3px` containing two `button` chips; the active chip
      raises with `background: var(--color-bg)`, `color: var(--color-ink)`,
      and `box-shadow: var(--shadow-sm)`; the inactive chip is muted
      `color: var(--color-slate-500)`. **No API change** — the existing
      `LanguageSwitcher.tsx` (T201 in M7) keeps its `{ currentLocale,
    label }` props, its children rendering, and its `onChange`
      handler. T217's "language switcher chip pair" assertion goes
      green.

### Marketing — Hero refactor (Principle VII — Server Components compose `FadeInOnScroll`)

- [x] **T228** [US-DesignSystem] Rewrite
      `apps/web/src/features/marketing/components/Hero/Hero.tsx`: - Keeps `async function Hero(): Promise<JSX.Element>` and the
      `const t = await getTranslations('marketing.hero')` server-side
      translation entry point. - Renders a two-column grid: copy column (eyebrow +
      `<h1>` headline with an `<em className={styles.serif}>` accent
      word wrapped through `t.rich('headline', { accent: (c) => <em
      className={styles.serif}>{c}</em> })` so Hebrew / English can
      position the accent independently + `<p>` subcopy + CTA row
      embedding the existing `<HeroCta />` client component + proof
      block reading `marketing.hero.proof.*` keys) and a visual
      column hosting `<HeroComposition />` (T229). - Each top-level Hero element is wrapped in a
      `<FadeInOnScroll delayMs={…}>` (the BCR fast path covers
      above-the-fold elements; the `delayMs` stagger reads 0 / 80 /
      160 / 240 / 320 ms to match the prototype's `Reveal` cadence).
- [x] **T229** [US-DesignSystem] Create
      `apps/web/src/features/marketing/components/Hero/HeroComposition.tsx` + `HeroComposition.module.css`: - Server Component (no hooks, no state) — pure layout. One
      component per file. - Renders the schedule card, the SOAP card overlay, the rotating
      seal SVG (CSS `@keyframes spinSlow 24s linear infinite`), and
      the reminder chip from the prototype, using mocked content
      sourced via `getTranslations('marketing.hero.composition')` —
      the mock content localizes alongside everything else. - `data-testid='hero-composition'`. T218 (`home-hero.cy.ts`)
      goes green on the composition assertion.
- [x] **T230** [US-DesignSystem] Rewrite
      `apps/web/src/features/marketing/components/Hero/Hero.module.css`
      and the new `HeroComposition.module.css`: - `.root` keeps the existing `position: relative; overflow:
      hidden; background: var(--color-marketing-bg);` shape but
      increases `padding-block: var(--section-padding-y);` and tunes
      `padding-inline` via `clamp()` for desktop / tablet. - The decorative blob (already in M2) gains a sibling clay-tinted
      blob via `background: radial-gradient(circle, color-mix(in srgb, var(--color-clay) 16%, transparent), transparent 65%)`. - `.headline` uses `font-family: var(--font-sans-display)`,
      `font-weight: 500`, `font-size: clamp(3.4rem, 6.4vw, 5.75rem)`,
      `letter-spacing: -0.035em`. The `.serif` accent inside the
      headline uses `font-family: var(--font-serif); font-style:
      italic; color: var(--color-clay); font-size: 1.08em;`. - All directional values logical (`padding-inline-{start,end}`,
      `inset-inline-{start,end}`, `text-align: start`).

### Marketing — FeatureGrid bento refactor (Principle VII)

- [x] **T231** [US-DesignSystem] Rewrite
      `apps/web/src/features/marketing/components/FeatureGrid/FeatureGrid.tsx`: - Keeps the `async function FeatureGrid(): Promise<JSX.Element>`
      server-component shape and the
      `const t = await getTranslations('marketing.features')` entry
      point. - Iterates the expanded `FEATURE_ENTRIES` (six entries, T233).
      Each `<FeatureCard />` is wrapped in
      `<FadeInOnScroll delayMs={(i % 3) * 80}>` so the cards stagger
      in three-at-a-time waves matching the desktop grid columns. - Passes `wide={entry.wide}` and `n={entry.n}` and
      `tag={t(`${entry.key}.tag`)}` down so `FeatureCard` (T232)
      stays presentational.
- [x] **T232** [US-DesignSystem] Rewrite
      `apps/web/src/features/marketing/components/FeatureCard/FeatureCard.tsx`
      — extends props to
      `{ icon: string; n: string; tag: string; title: string; description: string; wide?: boolean }`,
      renders the number eyebrow (Newsreader italic, clay color) + tag
      pill + title + body + a "Read more" `<Link>` (label from
      `marketing.features.cardCta`) with the prototype's arrow icon
      sliding on hover. Applies `styles.wide` modifier when `wide`
      is true. Keeps the icon emoji map as-is — no SVG icon migration
      in M7.5.
- [x] **T233** [US-DesignSystem] Update
      `apps/web/src/features/marketing/content.ts`: - Extend the `FeatureKey` union to
      `'scheduling' | 'crm' | 'reminders' | 'soapNotes' | 'vault' | 'invoicing'`
      (two new entries: SOAP-notes-focused clinical-notes and the
      secure-vault attachment feature, both already shipped in M6 /
      M6.1 so they earn marketing surface attention). - Extend `FeatureEntry` to
      `{ readonly icon: string; readonly key: FeatureKey; readonly n: '01' | '02' | '03' | '04' | '05' | '06'; readonly wide?: boolean }`. - Grow `FEATURE_ENTRIES` to six entries in dependency order:
      `{ scheduling, n: '01', wide: true }` ·
      `{ crm, n: '02' }` ·
      `{ soapNotes, n: '03' }` ·
      `{ vault, n: '04' }` ·
      `{ reminders, n: '05' }` ·
      `{ invoicing, n: '06' }`.
      Pure data — no logic. The `icon` strings (`calendar`, `users`,
      `note`, `lock`, `bell`, `receipt`) are looked up in the existing
      `ICON_MAP` inside `FeatureCard.tsx`; T232 extends the map.
- [x] **T234** [US-DesignSystem] Append translation keys to
      `apps/web/messages/he.json` (authoritative — Hebrew first per M7's
      T195 rule) and mirror to `apps/web/messages/en.json` (T196 mirror
      rule). New keys, fully qualified: - `common.close` ("סגור" / "Close") — used by `MobileNavDrawer`. - `header.searchPlaceholder` — used by the unauthenticated search
      pill. - `header.cta.openDashboard` ("פתח את לוח הבקרה" / "Open the
      dashboard") — used by `MobileNavDrawer` footer. - `header.cta.tour` ("סיור של דקה" / "Take the 2-minute tour") —
      optional secondary CTA on the desktop header right side. - `marketing.hero.eyebrow` — "For independent clinics" he/en pair. - `marketing.hero.tagline` — `t.rich`-friendly string with one
      `<accent>{…}</accent>` slot for the Newsreader italic accent
      word (the M7 `getTranslations` ICU support handles this). - `marketing.hero.proof.rating` — "4.9 · from 312 clinics" he/en. - `marketing.hero.proof.cities` — "Therapists, GPs &amp; allied-
      health teams in <em>Tel Aviv, Berlin &amp; London.</em>" he/en
      with the `<em>` slot for the city list. - `marketing.hero.cta.tour` (alias / convenience for header). - `marketing.hero.composition.{today, countSuffix, rows.{0..3}.{time, name, subtitle, status}, soap.{eyebrow, subjective, objective, foot}, reminder.{title, subtitle}}`
      — used by `HeroComposition`. - `marketing.features.cardCta` — "Read more" link label. - `marketing.features.{scheduling,crm,reminders,invoicing}.tag` —
      tag-pill labels for the existing four cards (e.g.
      "Smart calendar", "CRM", "Comms", "Finance"). - `marketing.features.{soapNotes,vault}.{title,description,tag}` —
      the TWO new feature entries from T233.
      No key may be added to `en.json` without its mirror in `he.json`
      — the M7 T213 grep enforcement now scopes M7.5 too.
- [x] **T235** [US-DesignSystem] Rewrite
      `apps/web/src/features/marketing/components/FeatureGrid/FeatureGrid.module.css`
      and
      `apps/web/src/features/marketing/components/FeatureCard/FeatureCard.module.css`: - `FeatureGrid` grid: `display: grid; grid-template-columns:
      repeat(3, minmax(0, 1fr)); gap: var(--space-5);` at desktop
      (≥ 1024 px), collapses to `repeat(2, ...)` between 640 px and
      1024 px, single column below 640 px. - `FeatureCard.root` uses `border-radius: var(--radius-xl);
      background: var(--color-bone-soft); border: 1px solid
      var(--color-line); padding: var(--space-6); min-block-size:
      22rem; display: flex; flex-direction: column;`. Hover lift:
      `transform: translateY(-4px); background: var(--color-bg);
      box-shadow: var(--shadow-md);` with a `transition` covering
      `transform`, `background`, `box-shadow`, `border-color` over
      `var(--motion-slow) ease`. - `.wide` modifier: `grid-column: span 2;` at the desktop
      breakpoint only (use a `@media (width >= 1024px)` query —
      single column views show all six cards equally). - `.fcardNum` (number eyebrow): `font-family: var(--font-serif);
      font-style: italic; color: var(--color-clay);` at ~1.75rem. - All directional spacing logical.
      T219 (feature-grid-bento.cy.ts) goes green.

### Verification (Constitution V — milestone Definition of Done)

- [x] **T236** [US-DesignSystem] Run `pnpm turbo run typecheck` — must
      be clean. The typed `IntlMessages` augmentation from M7 (T197)
      catches every missing or mistyped translation key added in T234.
- [x] **T237** [US-DesignSystem] Update the existing Cypress specs
      `apps/web/cypress/e2e/homepage.cy.ts` and
      `apps/web/cypress/e2e/global-header.cy.ts` so their selectors and
      visible-text assertions match the new DOM (logged in T214's
      snapshot). All previously-green M2 / M7 specs must remain green
      after the refactor — no spec is deleted in M7.5, only retargeted.
- [ ] **T238** [US-DesignSystem] Run `pnpm --filter web test:e2e` —
      both the new M7.5 specs (T216–T220) AND every M0–M7 spec must be
      green.
- [ ] **T239** [US-DesignSystem] Lighthouse regression on `/` (he) and
      `/en`: Performance ≥ 90, Accessibility ≥ 90, Best Practices ≥ 90,
      SEO ≥ 90. The M2 baseline was 99 / 100 / 100 and M7.5 cannot
      regress it by more than one point on any axis; document the
      delta in `phase-7.5-deltas.md`.
- [x] **T240** [US-DesignSystem] Run `pnpm turbo run build` — must
      succeed with zero errors and zero new warnings. Catches
      `next/font` config issues, missing translation keys at compile
      time, and client-bundle drift (e.g. a `'use client'` boundary
      that pulls `node:fs` via a barrel import). This is the
      constitution v1.1.0 final gate.
- [x] **T241** [US-DesignSystem] Follow-up grep enforcement — both
      must return ZERO matches: 1. Directional CSS properties under
      `apps/web/src/components/SiteHeader/`,
      `apps/web/src/components/LanguageSwitcher/`,
      `apps/web/src/components/FadeInOnScroll/`, and
      `apps/web/src/features/marketing/`:
      `grep -nE 'padding-(left|right):|margin-(left|right):|border-(left|right):|^\s*(left|right):|text-align:\s*(left|right)' …`
      (the global `prototype.css`-style allowlist of physical
      declarations applies only to comments — annotated
      `/* physical, intentional */` lines pass; bare physical
      declarations fail). 2. English string literals inside the M7.5-modified components
      (`SiteHeader`, `MobileNavDrawer`, `LanguageSwitcher`, `Hero`,
      `HeroComposition`, `FeatureGrid`, `FeatureCard`,
      `FadeInOnScroll`): grep for `>[A-Za-z][^<>]{2,}<` excluding
      `data-testid`, `aria-label` referencing translation keys,
      and the SVG `<text>` contents (the rotating-seal SVG hard-
      codes "CARE FIRST · CALM SOFTWARE" — this is intentional
      decorative typography and lives in
      `HeroComposition.module.css` as content / pseudo-element OR
      is wrapped in `<text>` with `aria-hidden="true"` and
      documented in `phase-7.5-deltas.md` as an exception).
- [x] **T242** [US-DesignSystem] Remove the reference prototype: `git
    rm -r apps/web/_temp_design/`. Confirm via `pnpm turbo run build`
      that no file under `apps/web/src/` still imports from
      `_temp_design/`. The reference is preserved in git history (the
      commit hash is recorded in `phase-7.5-deltas.md`); the working
      tree no longer ships it.

**Checkpoint**: M7.5 ships. The marketing surface + global `SiteHeader`
consume the final token palette (`--color-bone`, `--color-ink`,
`--color-clay`, `--color-teal`, `--color-blush`, `--font-serif`,
`--font-sans-display`, `--shadow-lg`, `--radius-xl`, `--motion-slow`),
Newsreader + Geist load via `next/font`, `FadeInOnScroll` is the
reusable scroll-motion primitive every later phase inherits, every label
is a translation key, every layout is RTL-correct, and the prototype
reference directory is deleted. M8 (Dashboard) begins on the final
design language with no retro-skin debt.

### Dependencies within Milestone 7.5

- T214–T215 (setup / audit) → first.
- T216–T220 (tests) are written next and must FAIL before T221–T235.
- T221 (tokens) blocks T222 (next/font wires CSS variables that
  `tokens.css` documents), T225 (`SiteHeader.module.css` consumes new
  tokens), T230 (Hero / `HeroComposition` CSS consume them), T235
  (FeatureGrid / FeatureCard CSS consume them), T227
  (`LanguageSwitcher.module.css` consumes them).
- T222 (fonts) blocks T230 + T235 (every `var(--font-serif)` /
  `var(--font-sans-display)` consumer).
- T223 (`FadeInOnScroll`) blocks T228 (Hero wraps blocks), T231
  (FeatureGrid wraps each card).
- T224 (`SiteHeader.tsx`) blocks T225 (its CSS module) and T226
  (`MobileNavDrawer` is mounted from inside it).
- T226 (`MobileNavDrawer`) consumes `common.close` from T234 — T234
  must land before T226's tests can pass (the test reads the
  translated label).
- T227 (`LanguageSwitcher` restyle) is independent of T224–T226 and
  can ship in parallel.
- T228 (`Hero.tsx`) consumes T229 (`HeroComposition`) so T229 lands
  first; T230 (CSS) lands last of the Hero cluster.
- T231 (`FeatureGrid.tsx`) consumes T233 (content map) and T234
  (translation keys); both must land before T231.
- T232 (`FeatureCard.tsx`) consumes T233 (`wide` flag + `n` index) and
  T234 (cardCta key).
- T235 (FeatureGrid + FeatureCard CSS) lands after T231 + T232 + T233.
- T236–T242 (verification) run strictly in order: typecheck → existing
  spec rewrites → full Cypress suite → Lighthouse → production build →
  grep enforcement → prototype cleanup.

### Parallel execution — Milestone 7.5

#### After T215 (test phase)

```text
T216  design-tokens.cy.ts          — apps/web/cypress/e2e/
T217  site-header-v2.cy.ts          — apps/web/cypress/e2e/
T218  home-hero.cy.ts               — apps/web/cypress/e2e/
T219  feature-grid-bento.cy.ts      — apps/web/cypress/e2e/
T220  fade-in-on-scroll.cy.ts       — apps/web/cypress/e2e/
```

#### After T223 (`FadeInOnScroll` primitive live) + T234 (translations)

```text
T224  SiteHeader.tsx                — apps/web/src/components/SiteHeader/
T227  LanguageSwitcher.module.css   — apps/web/src/components/LanguageSwitcher/
T228  Hero.tsx                       — apps/web/src/features/marketing/components/Hero/
T231  FeatureGrid.tsx               — apps/web/src/features/marketing/components/FeatureGrid/
T232  FeatureCard.tsx               — apps/web/src/features/marketing/components/FeatureCard/
```

(`T225`, `T226`, `T229`, `T230`, `T235` each block on their respective
`.tsx` predecessors; they CANNOT parallelize with the row above.)

---

## Phase 7.4: Milestone 8 — Clinic Dashboard (turns `/dashboard` into the clinical control center; was Phase 7.3 before the 2026-05-26 insertion of M7.5 design-system polish)

**Goal**: Replace the placeholder `<h1>Dashboard</h1>` at `/dashboard` with the
practitioner's clinical control center: a high-level metrics row, a quick-action
panel, today's agenda, and a recent-activity feed. Read-only aggregation over
existing M3 / M5 / M6 data — no new tables, no new entities, no writes from this
page.

**Detailed design**: see [`plan.md`](./plan.md) "Addendum: Milestone 8 — Clinic
Dashboard (was M7 before the 2026-05-25 late-afternoon renumbering)".
Materializes the implied landing surface for FR-005 (tenant isolation), FR-008
(calendar overview), FR-017 (patient directory), and FR-020 (SOAP notes) — no
new functional requirements.

**Independent Test**: An authenticated practitioner can (a) log in and land on
`/dashboard` and see four populated regions — metrics row (Active Patients,
Appointments This Week, Appointments This Month, SOAP Notes This Month, each
with a number), a Quick Actions panel (4 buttons), today's Agenda (an ordered
list of today's non-cancelled appointments with patient name, time, and
treatment-type color), and a Recent Activity feed (last 10 patient creations
and SOAP-note creations interleaved newest-first); (b) click each Quick Action
button and land on the correct route — `/patients/new`, `/calendar?new=1`,
`/calendar`, `/patients`; (c) log out and log in as another clinic seeded with
strictly different numbers — none of clinic A's counts or names appear
anywhere on the dashboard.

**Depends on**: M3 (Patient soft-delete), M5 (Appointment, status enum,
`startsAt`), M6 (SoapNote model + tenant extension coverage), M2 (pastel
tokens / dashboard typography), M1 (`TenantContext`, `JwtAuthGuard`), **M7
(i18n / RTL infrastructure — every dashboard label uses `useTranslations`
keys not English literals; every widget uses CSS logical properties so the
grid mirrors in `dir="rtl"`)**.
**Blocks**: nothing — M9 (Notifications), M10 (Invoicing), M11 (Admin) are
independent.

### Constitution enforcement (applies to every task in this phase)

Same enforcement block as M6 / M6.1 / M7 (see Constitution v1.2.0). Highlights for M8:

- **Principle II — Separation of Concerns**: every date-range computation in
  `packages/utils/src/dashboard/dateRanges.ts`; the activity-feed merger in
  `packages/utils/src/dashboard/mergeActivityFeed.ts`; **no** inline date math
  inside `DashboardService` or inside any React component; controller is
  routing + DTO binding only. **All label text goes through `useTranslations`
  keys added in M7's `apps/web/messages/{he,en}.json`** — no English literals
  in JSX.
- **Principle III — SOLID & Simplicity**: three narrow service methods
  (`getMetrics`, `getAgenda`, `getActivity`) — no generic `aggregate(kind, opts)`
  god-method, no combined `/dashboard/overview` endpoint, no per-user widget
  customization.
- **Principle IV — Type Safety**: all DTOs inferred via `z.infer` from
  `packages/shared/src/schemas/dashboard.ts`; activity item is a Zod
  discriminated union (`z.discriminatedUnion('type', […])`); query params
  validated by Zod schemas — no `any`, no casts.
- **Principle V — Test-Backed Delivery**: T246–T248 are written FIRST and must
  FAIL before T249–T263.
- **Principle VI — Multi-Tenant Isolation**: `DashboardService` uses
  `TenantContext`; every Prisma read flows through the existing tenant
  extension (already covers `Patient`, `Appointment`, `SoapNote`); cross-
  clinic probe in `dashboard.e2e-spec.ts` is non-negotiable.
- **Principle VII — Component & Styling Discipline**: `page.tsx` upgraded to a
  thin Server Component shell that exports `metadata` + renders one
  `<DashboardPageClient />`; every widget is its own one-component-per-file
  client component with co-located `*.module.css`; React Query owns server
  state per widget; CSS Modules only. **Every dashboard `*.module.css` uses
  CSS logical properties (per M7's substitution map)** so the grid + cards
  - skeleton placeholders mirror correctly in `dir="rtl"`.

### Story setup

- [ ] T243 [US-Dashboard] Confirm M8 needs no new npm dependencies — `date-fns-tz`
      already ships from M5 (recurrence math), `@tanstack/react-query` already
      ships from M3, `next-intl` already ships from M7, native CSS Grid
      handles layout. No charting library, no icon library beyond the
      M2-shipped inline SVG primitives.
- [ ] T244 [US-Dashboard] Confirm the project's clinic timezone constant is
      reachable from the API (the existing `Asia/Jerusalem` default used by M5
      recurrence). If it lives only in `packages/utils/src/datetime/`, expose
      a `CLINIC_TIMEZONE` constant from the barrel so `DashboardService` can
      pass it to `dateRanges` helpers without re-deriving it.
- [ ] T245 [US-Dashboard] Verify the existing Prisma tenant extension's
      allow-list already includes `Patient`, `Appointment`, `SoapNote` (it
      does — added in M3 / M5 / M6). M8 adds NO new model, so no extension
      change is required. Add a one-line code comment in the extension noting
      that `DashboardService` reads rely on this allow-list.

### Tests for User Story Dashboard — M8 scope (REQUIRED — Constitution Principle V) ⚠️

> **NOTE: Write these tests FIRST and ensure they FAIL before implementing T249–T263.**

- [ ] T246 [P] [US-Dashboard] Jest unit tests for the date-range helpers in
      `packages/utils/src/dashboard/dateRanges.test.ts` — cover
      `startOfDayInTz` / `endOfDayInTz` (a UTC instant near local midnight
      lands on the correct local day), `startOfWeekInTz` (Monday start —
      explicit choice, document in code comment), `endOfWeekInTz`,
      `startOfMonthInTz`, `endOfMonthInTz` (28/29/30/31-day months), DST
      forward and DST back (US tz used as a fixture so the test is portable;
      `Asia/Jerusalem` covered as the project default); assert ≥ 80% line/
      branch coverage of the module
- [ ] T247 [P] [US-Dashboard] Jest unit tests for the activity-feed merger in
      `packages/utils/src/dashboard/mergeActivityFeed.test.ts` — cover empty
      inputs (`[],[]` → `[]`), single-source dominance (`[a,b,c],[]` → in
      order), interleaving by `occurredAt DESC`, tie-breaking (when two items
      share the same `occurredAt`, the order is stable and deterministic),
      `limit` truncation (input total > limit), `limit > total` returns all
      items, negative / zero limit guarded; assert ≥ 80% coverage
- [ ] T248 [P] [US-Dashboard] API E2E spec
      `apps/api/test/e2e/dashboard/dashboard.e2e-spec.ts` proving the five
      required assertions × three endpoints — (1) **auth**: no/invalid token
      → 401 on `GET /dashboard/metrics`, `GET /dashboard/agenda`,
      `GET /dashboard/activity`; (2) **tenant isolation**: seed clinic A with
      7 patients / 3 today-appts (non-cancelled) / 2 SOAP notes, clinic B
      with 99 / 99 / 99 — clinic A's three responses contain ONLY clinic A's
      numbers and items, zero leakage of any clinic B id, name, or count;
      (3) **DTO validation**: `?date=bogus` → 400 with Zod error shape,
      `?date=2026-13-40` → 400, `?limit=999` → 400, `?limit=-1` → 400;
      (4) **happy path**: counts match the seed exactly; `/agenda` items are
      ordered `startsAt ASC` with patient + treatment-type joined in;
      `/activity` items merged newest-first across both sources;
      (5) **edges**: empty clinic returns `0` / `[]` everywhere with no
      nulls; soft-deleted patients excluded from `activePatients`;
      `CANCELLED` and `NO_SHOW` appointments excluded from
      `appointmentsThisWeek` / `appointmentsThisMonth` AND from `/agenda`;
      an appointment whose UTC `startsAt` is "tomorrow UTC" but "today" in
      clinic-local time lands on today's agenda
- [ ] T249 [P] [US-Dashboard] Cypress spec `apps/web/cypress/e2e/dashboard.cy.ts`
      — log in → assert `/dashboard` URL → assert each of the four widgets is
      visible by its `data-cy` hook (`dashboard-metrics`, `dashboard-quick-
actions`, `dashboard-agenda`, `dashboard-activity`); intercept each of
      the three `GET /dashboard/*` endpoints with `cy.intercept` and a 200ms
      delay so the skeleton component is observable; assert each
      `data-cy="*-skeleton"` exists at first then is replaced by the real
      widget; assert at least one MetricCard shows a numeric value; assert
      the agenda either renders ≥ 1 item or the "No appointments today"
      empty state; assert activity feed either renders ≥ 1 item or the empty
      state
- [ ] T250 [P] [US-Dashboard] Cypress spec
      `apps/web/cypress/e2e/dashboard-quick-actions.cy.ts` — log in, land on
      `/dashboard`; for each Quick Action button by `data-cy`
      (`quick-action-new-patient`, `quick-action-schedule-appointment`,
      `quick-action-view-calendar`, `quick-action-patient-list`), click and
      assert `cy.location('pathname')` matches the expected path; for
      Schedule Appointment additionally assert `cy.location('search')`
      contains `new=1`; navigate back to `/dashboard` between assertions
- [ ] T251 [P] [US-Dashboard] Cypress spec
      `apps/web/cypress/e2e/dashboard-tenant-isolation.cy.ts` — seed two
      clinics with strictly different counts (A: 3 patients, 1 today-appt
      for `Alice`; B: 11 patients, 0 today-appts, no `Alice`); log in as
      clinic A's user → assert Active Patients card text contains `3` and
      the agenda contains `Alice`; log out (`cy.clearCookies()` + visit
      `/login`); log in as clinic B's user → assert Active Patients card
      text contains `11` and NOT `3`; assert the entire `/dashboard` DOM
      contains no occurrence of `Alice` (Cypress `cy.contains('Alice')
.should('not.exist')`)

### Pure logic — `packages/utils` (Principle II)

- [ ] T252 [US-Dashboard] Implement `dateRanges.ts` in
      `packages/utils/src/dashboard/dateRanges.ts` and export from
      `packages/utils/src/dashboard/index.ts` plus the package barrel — pure
      functions backed by `date-fns-tz`: `startOfDayInTz(date, tz)`,
      `endOfDayInTz(date, tz)`, `startOfWeekInTz(date, tz)` (Monday-start;
      this is a deliberate choice — document in a code comment), `endOf
WeekInTz`, `startOfMonthInTz`, `endOfMonthInTz`; every function returns
      a `Date` representing the UTC instant of the local boundary; no
      side effects; makes T246 pass
- [ ] T253 [P] [US-Dashboard] Implement `mergeActivityFeed.ts` in
      `packages/utils/src/dashboard/mergeActivityFeed.ts` — pure function
      `mergeActivityFeed<T extends { occurredAt: Date }>(a: T[], b: T[],
limit: number): T[]` that concatenates, sorts by `occurredAt` desc
      (stable; ties preserve input order), and slices to `limit`;
      `limit` guarded `Math.max(0, limit | 0)`; makes T247 pass
- [ ] T254 [US-Dashboard] Add a `packages/utils/package.json` exports entry
      `"./dashboard": { "import": "./src/dashboard/index.ts", "types":
"./src/dashboard/index.ts" }` if the build gate fails on the first
      compile of the API service importing the new helpers — mirrors the
      M6.1 `./attachment` subpath pattern, which exists specifically to keep
      the root barrel from pulling node-only modules into the web bundle.
      Verify the same isn't needed pre-emptively if the new `dashboard/` is
      pure ESM with no `node:*` imports (it is — only `date-fns-tz`).

### Shared contracts — `packages/shared` (Principle IV)

- [ ] T255 [P] [US-Dashboard] Add the dashboard schemas to a new
      `packages/shared/src/schemas/dashboard.ts` — define and export:
      `dashboardMetricsResponseSchema` (`{ activePatients, appointments
ThisWeek, appointmentsThisMonth, soapNotesThisMonth }`, all
      `z.number().int().nonnegative()`); `dashboardAgendaQuerySchema`
      (`{ date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional() }`);
      `dashboardAgendaItemSchema` (`{ id, startsAt: z.coerce.date(),
endsAt: z.coerce.date(), status: appointmentStatusEnum, patient: { id,
firstName, lastName }, treatmentType: { name, color } }`);
      `dashboardAgendaResponseSchema` (`{ date: z.string(),
items: dashboardAgendaItemSchema.array() }`);
      `dashboardActivityQuerySchema` (`{ limit: z.coerce.number().int()
.min(1).max(25).default(10).optional() }`);
      `dashboardActivityItemSchema` (`z.discriminatedUnion('type', [
patientAddedSchema, soapNoteCreatedSchema ])`);
      `dashboardActivityResponseSchema` (`{ items:
dashboardActivityItemSchema.array() }`); inferred TS types via
      `z.infer` exported alongside. Update
      `packages/shared/src/schemas/index.ts` barrel to re-export `./dashboard`

### API — `apps/api/src/dashboard` (Principles II, III, VI)

- [ ] T256 [US-Dashboard] `DashboardService` in
      `apps/api/src/dashboard/dashboard.service.ts` — three methods, each
      using the tenant-scoped Prisma client (auto-clinicId via the
      extension): `getMetrics()`: `Promise.all` of four `prisma.<model>
.count` calls (`patient` where `deletedAt: null`; `appointment` where
      `startsAt` in current week range AND `status NOT IN ('CANCELLED',
'NO_SHOW')`; `appointment` for month with same status filter;
      `soapNote` where `createdAt` in current month); ranges computed via
      the new `packages/utils/dashboard/dateRanges` helpers — NO inline
      date math; `getAgenda(date?: string)`: parse `date` (or default to
      today) into `startOfDayInTz` / `endOfDayInTz`, one
      `prisma.appointment.findMany` with `where: { startsAt: { gte,
lt }, status: { in: ['SCHEDULED', 'CONFIRMED', 'COMPLETED'] } }`,
      `orderBy: { startsAt: 'asc' }`, `include: { patient: { select: { id,
firstName, lastName } }, treatmentType: { select: { name, color } } }`
      — Prisma resolves the JOINs in a single SQL statement, no N+1;
      `getActivity(limit = 10)`: two parallel `prisma.patient.findMany`
      (`select: { id, firstName, lastName, createdAt }`, `orderBy: createdAt
desc`, `take: limit`) and `prisma.soapNote.findMany` (`include: {
patient: { select } }`, same ordering/take); map each to the
      `dashboardActivityItemSchema` shape and merge via the pure
      `mergeActivityFeed` helper — NO inline merging logic
- [ ] T257 [US-Dashboard] `DashboardController` in
      `apps/api/src/dashboard/dashboard.controller.ts` —
      `@Controller('dashboard')` + `@UseGuards(JwtAuthGuard)`;
      `@Get('metrics')`, `@Get('agenda')`, `@Get('activity')` — each method
      is routing + DTO binding ONLY: pipe query params through the
      `ZodValidationPipe(dashboard*QuerySchema)` and delegate to the service.
      No business logic, no inline filtering. Add `@ApiTags('dashboard')`
      and `@ApiResponse` decorators for Swagger
- [ ] T258 [US-Dashboard] `DashboardModule` in
      `apps/api/src/dashboard/dashboard.module.ts` — declare the controller
      and service; import `PrismaModule` (or whichever module exposes the
      tenant-scoped Prisma — match M3 / M5 / M6); register the module in the
      top-level `AppModule` `imports` array

### Frontend — feature folder & React Query hooks (Principle VII)

- [ ] T259 [P] [US-Dashboard] React Query hooks in
      `apps/web/src/features/dashboard/api/` — one file per hook,
      one-export-per-file: `useDashboardMetrics.ts` calls
      `fetchWithAuth<schemas.DashboardMetricsResponse>('/dashboard/metrics')`
      with `queryKey: ['dashboard', 'metrics']`, `staleTime: 60_000`;
      `useDashboardAgenda.ts` accepts optional `date: string`, queryKey
      `['dashboard', 'agenda', date ?? 'today']`, `staleTime: 30_000`;
      `useDashboardActivity.ts` accepts optional `limit: number`, queryKey
      `['dashboard', 'activity', limit ?? 10]`, `staleTime: 30_000`. None
      retry on 401 (let the existing fetch wrapper handle session expiry);
      no `any`

### Frontend — page shell (Principle VII)

- [ ] T260 [US-Dashboard] Replace
    `apps/web/src/app/(app)/dashboard/page.tsx` with a thin Server
    Component shell — REMOVE the `'use client'` and the `<h1>Dashboard
</h1>`; export `metadata = { title: 'Dashboard | ClinicManager' }`
  and the default function returns `<DashboardPageClient />`. The file
  MUST own only `metadata` + route segment config (e.g. `dynamic =
'force-dynamic'` if needed for auth) — no UI, no state

### Frontend — widgets (Principle VII — one component per file, co-located CSS Modules)

- [ ] T261 [US-Dashboard] `DashboardPageClient` in
      `apps/web/src/features/dashboard/components/DashboardPageClient/
DashboardPageClient.tsx` + `.module.css` — `'use client'`; renders
      the responsive CSS Grid containing `<MetricsRow />`,
      `<QuickActionsPanel />`, `<AgendaWidget />`, `<ActivityFeed />`; the
      grid is 1-column at `<1024px` and 2-column at `≥1024px` (CSS only — no
      JS breakpoint matching); uses the pastel tokens from
      `apps/web/src/styles/tokens.css` shipped in M2; `data-cy=
"dashboard-page"`
- [ ] T262 [P] [US-Dashboard] `MetricsRow` +
      `MetricsRowSkeleton` + `MetricCard` — three files in
      `apps/web/src/features/dashboard/components/MetricsRow/` (the row
      and skeleton are siblings; the card is its own subdirectory). The row
      calls `useDashboardMetrics()` and renders 4 `<MetricCard>` children
      (Active Patients, Appointments This Week, Appointments This Month,
      SOAP Notes This Month) — pass each card the relevant numeric value;
      on `isPending` render `<MetricsRowSkeleton />`; on `isError` render an
      inline retry button that calls `refetch()`. Each MetricCard is a
      presentational `{ label, value }` component. `data-cy=
"dashboard-metrics"` on the row; `data-cy="dashboard-metrics-
skeleton"` on the skeleton
- [ ] T263 [P] [US-Dashboard] `QuickActionsPanel` in
      `apps/web/src/features/dashboard/components/QuickActionsPanel/` +
      `.module.css` — renders four `next/link` `<Link href>` buttons; href
      and `data-cy` values:
      `('/patients/new', 'quick-action-new-patient')`,
      `('/calendar?new=1', 'quick-action-schedule-appointment')`,
      `('/calendar', 'quick-action-view-calendar')`,
      `('/patients', 'quick-action-patient-list')`. Each button is styled
      via the module's `.button` class; no JS click handlers — pure link
      navigation. `data-cy="dashboard-quick-actions"` on the panel
- [ ] T264 [P] [US-Dashboard] `AgendaWidget` +
      `AgendaWidgetSkeleton` + `AgendaItem` in
      `apps/web/src/features/dashboard/components/AgendaWidget/` — the
      widget calls `useDashboardAgenda()`, renders a header
      ("Today's Agenda") + either a list of `<AgendaItem>` children or the
      empty-state copy "No appointments today."; the item shows
      `startsAt`–`endsAt` (formatted via the existing time-format helper
      in `packages/utils/datetime/`), patient first + last name, treatment-
      type name, a color swatch driven by `treatmentType.color`, and the
      status pill; on `isPending` renders `AgendaWidgetSkeleton`; on
      `isError` an inline retry button. `data-cy="dashboard-agenda"` on the
      widget; `data-cy="dashboard-agenda-skeleton"` on the skeleton;
      `data-cy="dashboard-agenda-item"` on each item
- [ ] T265 [P] [US-Dashboard] `ActivityFeed` +
      `ActivityFeedSkeleton` + `ActivityFeedItem` in
      `apps/web/src/features/dashboard/components/ActivityFeed/` — the feed
      calls `useDashboardActivity()`, renders a header ("Recent Activity") + either a list of `<ActivityFeedItem>` children or the empty-state
      "No recent activity."; the item branches on `item.type`:
      `'patient_added'` → "Added patient \<Name\> · \<relative time\>";
      `'soap_note_created'` → "SOAP note for \<Name\> · \<relative time\>"
      with the patient name linking to `/patients/[id]`; relative time uses
      a `formatRelativeShort` pure helper in `packages/utils/datetime/`
      (extract if it doesn't already exist — Principle II forbids inline
      time math); on `isPending` renders `ActivityFeedSkeleton`. `data-cy=
"dashboard-activity"` on the feed; `data-cy="dashboard-activity-
skeleton"` on the skeleton; `data-cy="dashboard-activity-item"` on
      each item

### Verification (Constitution V — milestone Definition of Done)

- [ ] T266 [US-Dashboard] Run `pnpm turbo run typecheck` — zero TypeScript
      errors; confirm no `any`, no `as` casts were introduced in the new
      dashboard code (`git diff` of `apps/api/src/dashboard/`,
      `apps/web/src/features/dashboard/`, `packages/utils/src/dashboard/`,
      and `packages/shared/src/schemas/dashboard.ts`)
- [ ] T267 [US-Dashboard] Run `pnpm turbo run test` — the new
      `dateRanges.test.ts` and `mergeActivityFeed.test.ts` suites are green
      and `packages/utils` coverage stays ≥ 80%
- [ ] T268 [US-Dashboard] Run `pnpm --filter api test:e2e` —
      `dashboard.e2e-spec.ts` is green: all five required assertions across
      all three endpoints, the cross-clinic probe with strictly different
      seeded counts, the empty-clinic edge, the soft-deleted-patient edge,
      the cancelled / no-show exclusion, the local-day boundary edge; full
      API suite still green
- [ ] T269 [US-Dashboard] Run `pnpm --filter web test:e2e` —
      `dashboard.cy.ts`, `dashboard-quick-actions.cy.ts`, and
      `dashboard-tenant-isolation.cy.ts` all green; no pre-existing dev-
      suite regressions introduced
- [ ] T270 [US-Dashboard] Run `pnpm turbo run build` — production build
      succeeds with no Webpack / server-client-boundary errors (the
      constitution v1.1.0 final gate). If a barrel pulls a `node:*` module
      into the client bundle through `packages/utils`, fall back to the
      M6.1 subpath-export remedy (`./dashboard` exports entry — see T254).
- [ ] T271 [US-Dashboard] Follow-up grep —
      `git grep -nE "useEffect\\([^)]*fetch|date-fns" apps/web/src/features/dashboard/`
      returns ZERO matches (no inline fetch in components — must go through
      React Query; no inline date-fns imports in components — must go
      through `packages/utils/dashboard`). The only allowed `date-fns*`
      import in `apps/web/src/features/dashboard/` is the relative-time
      formatter consumed from `packages/utils/datetime/`.

**Checkpoint**: `/dashboard` is no longer a placeholder. The practitioner
lands on a populated control center on every login: four metric cards, four
quick-action buttons that route correctly, today's agenda interleaved with a
recent-activity feed, every read scoped to the caller's `clinicId`, every
widget cacheable and individually skeleton-able, and every byte of dashboard
data served by the new `DashboardModule` with no N+1 queries.

### Dependencies within Milestone 8

- T243–T245 (setup / verification) → first.
- T246–T251 (tests) are written next and must FAIL before T252–T265.
- T252 (date-range helper) and T253 (merge helper) block T256 (service),
  which must NOT inline either piece of logic.
- T255 (Zod schemas) blocks T256 (service uses inferred types for return
  shapes) AND T259 (hooks reference response types).
- T256 (service) blocks T257 (controller delegates only).
- T257 + T258 (controller + module) block T259 (React Query hooks need a
  live endpoint).
- T259 (hooks) blocks T261–T265 (widgets consume the hooks).
- T261 (page client) is the integration point — it imports T262–T265 and
  must compose them in the documented grid.
- T260 (page shell rewrite) depends on T261 (the client component exists).
- T266–T271 (verification) run after T265.

### Parallel execution — Milestone 8

#### After T245 (tests)

```text
T246  dateRanges.test.ts                — packages/utils/src/dashboard/
T247  mergeActivityFeed.test.ts         — packages/utils/src/dashboard/
T248  dashboard.e2e-spec.ts             — apps/api/test/e2e/dashboard/
T249  dashboard.cy.ts                   — apps/web/cypress/e2e/
T250  dashboard-quick-actions.cy.ts     — apps/web/cypress/e2e/
T251  dashboard-tenant-isolation.cy.ts  — apps/web/cypress/e2e/
```

#### After T259 (hooks live)

```text
T262  MetricsRow + Skeleton + MetricCard       — features/dashboard/components/MetricsRow/
T263  QuickActionsPanel                        — features/dashboard/components/QuickActionsPanel/
T264  AgendaWidget + Skeleton + AgendaItem     — features/dashboard/components/AgendaWidget/
T265  ActivityFeed + Skeleton + FeedItem       — features/dashboard/components/ActivityFeed/
```

## Roadmap: Milestones M9–M12 (dependency-ordered)

Each is summarized with its goal and independent test; run `/speckit-tasks`
again (or expand this file) when a milestone becomes active to generate its
detailed, executable checklist. M9's detailed tasks will begin at **T272**
(the next free integer after M8 Dashboard's renumbered range T243–T271).
Every milestone inherits the same Constitution enforcement block as M2, M5,
M6, M6.1, M7 (i18n / RTL), and M8.

### Phase 9: Milestone 9 — Notifications: Reminders (US3 — was M8 / originally M7)

- **Goal**: Transport-agnostic `NotificationService` + `TwilioWhatsAppProvider`; daily
  reminder cron; inbound webhook with signature verification and idempotency; confirmation
  replies transition appointments to `CONFIRMED`. Covers FR-024–FR-029.
- **Independent Test**: Run PRD Flow #4 — seed an appointment, run the reminder cycle, post
  a captured confirmation webhook, and confirm the calendar block flips to confirmed.
- **Depends on**: M5 (appointments), M7 (the WhatsApp reminder template body is rendered
  from the M7 translation dictionaries so the patient receives the message in the clinic's
  chosen locale).
- **Key tests**: unit (confirm-pattern matcher, signature verifier);
  `notifications.e2e-spec.ts`, `webhooks-twilio.e2e-spec.ts` (idempotency, signature
  failure → 403); `whatsapp-confirm.cy.ts`.

### Phase 10: Milestone 10 — Invoicing Integration (US4 — was M9 / originally M8)

- **Goal**: `Invoice` + `InvoiceConfig` models; `IInvoiceProvider` adapter with
  `MorningInvoiceProvider`; Generate Receipt from appointment or patient profile; API keys
  encrypted at rest. Covers FR-030–FR-034, FR-037.
- **Independent Test**: Run PRD Flow #2 — treat a patient, write a SOAP note, generate a
  receipt, and confirm the receipt link opens.
- **Depends on**: M5 (appointments), M4 (treatment-type pricing), M7 (the Generate-Receipt
  UI, the success/error toasts, and the receipt-link affordance use translation keys; the
  ILS formatter is consumed via `next-intl`'s `useFormatter`).
- **Key tests**: unit (AES-256-GCM round-trip, `formatILS`); `invoices.e2e-spec.ts`
  (provider timeout → 502, 4xx → 422, tenant probe); `daily-routine.cy.ts`.

### Phase 11: Milestone 11 — System Admin Surface (US6 — was M10 / originally M9)

- **Goal**: Internal `/admin` area for `SYSTEM_ADMIN` — read-only clinics list, MAU, recent
  webhook errors, failed reminder jobs; role guard + IP allowlist. Covers FR-035, FR-036.
- **Independent Test**: Log in as a System Admin and view the clinics list; confirm a
  `PRACTITIONER` token receives 403 on every `/admin/*` route.
- **Depends on**: M1 (roles), M7 (admin chrome uses translation keys). **Best after**: M9
  (webhook error data exists).
- **Key tests**: `admin.e2e-spec.ts` (role guard, IP allowlist); `admin-surface.cy.ts`.

### Phase 12: Milestone 12 — Hardening & Launch Prep (cross-cutting — was M11 / originally M10)

- **Goal**: Observability (pino, Sentry, `/healthz` + `/readyz`); rate limiting on auth +
  webhook routes; final CI coverage gates; backup + outage runbooks; production deploy.
- **Independent Test**: The full pre-launch gate in `quickstart.md` passes; all four PRD
  Cypress specs green in CI on `main`.
- **Depends on**: M3–M11.

---

## Dependencies & Execution Order

### Phase dependencies

- **Phase 1 Setup (M0)** — ✅ complete.
- **Phase 2 Foundational (M1)** — ✅ complete; unblocked all user stories.
- **Phase 3 (M3)** — ✅ complete; depended only on M1.
- **Phase 4 (M4)** — ✅ complete; depended only on M1.
- **Phase 5 (M5)** — ✅ complete; depended on M3 (patients) + M4 (treatment types, calendar).
- **Phase 6 (M2)** — ✅ complete; shipped the redesigned pastel marketing
  homepage plus the global, auth-aware `SiteHeader`.
- **Phase 7 (M6)** — ✅ complete; closed US2 with the clinical workflow on the
  patient profile AND absorbed the routing flattening, the global patient
  search, and the calendar-modal patient link. Depends on M3 (patients,
  attachments) and M5 (appointments, `AppointmentModal`). Blocks M9 (PRD Flow
  #2 sequences SOAP-note creation before invoice generation).
- **Phase 7.1 (M6.1)** — ✅ complete; secure attachment viewer + `AuditLog`.
- **Phase 7.2 (M7 — i18n & RTL Infrastructure)** — **current**; inserted
  2026-05-25 late afternoon ahead of the Clinic Dashboard. Installs
  `next-intl`, makes `<html dir>` locale-driven, refactors Login / Patient
  List / Calendar / Patient Profile / global chrome / marketing into
  translation keys, sweeps CSS Modules for logical properties, and ships a
  language switcher. Depends on M0–M6.1 (the surfaces being refactored).
  Blocks every subsequent milestone (M8–M12 all add translation keys and
  logical CSS, never English literals or directional CSS).
- **Phase 7.3 (M8 — Clinic Dashboard, was M7 before the 2026-05-25
  late-afternoon renumbering)** — roadmap; turns `/dashboard` from a
  placeholder into the clinical control center. Task IDs shifted from
  T181..T209 to T243..T271 to make room for M7's T181..T213. Depends on
  M3 + M5 + M6 + **M7** (every label is a translation key; every layout
  uses logical CSS). Blocks nothing.
- **M7** (i18n / RTL, inserted 2026-05-25 late afternoon) depends on M0–M6.1
  (the surfaces it refactors). Blocks M8–M12; **M8** (Clinic Dashboard, was
  M7) depends on M3 + M5 + M6 + M7; **M9** (Notifications, was M8 /
  originally M7) depends on M5 + M7; **M10** (Invoicing, was M9 /
  originally M8) depends on M4 + M5 + M7; **M11** (Admin, was M10 /
  originally M9) depends on M1 + M7 (best after M9); **M12** (Hardening, was
  M11 / originally M10) depends on M3–M11.

### Within Milestone 5

- Tests (T068–T072) are written FIRST and must FAIL before implementation.
- Order: story setup (T067) → tests (T068–T072) → pure logic (T073) → shared schema (T074) →
  data layer (T075–T077) → API (T078–T081) → frontend (T082–T089) → verification (T090–T093).
- T073 (overlap detection) makes T068 pass and is consumed by T078.
- T076 (migration + seed) and T077 (tenant/soft-delete extension) both depend on T075 (models exist).
- T078 (service) depends on T073 (overlap), T074 (schemas), T077 (tenant scoping), and the
  pre-existing `statusTransitions` reducer and `expandRRule` expander in `packages/utils`.
- T079 (DTOs) depends on T074; T080 (controller) depends on T078 + T079; T081 (module) depends on T080.
- T082 (React Query hooks) depends on T080–T081 (API available).
- T084 (drag/resize wiring) depends on T082 (update mutation).
- T085–T087 (components) depend on T074 (schema/types) and T082; T086 reuses the M3
  `usePatients` hook and `PatientForm` component.
- T088 (calendar page integration) depends on T082, T084, and T085.

## Parallel Execution Examples

### Milestone 5 — tests (after T067)

```text
T068  Overlap-detection unit tests      — packages/utils/src/appointment/overlap.test.ts
T069  API E2E appointments              — apps/api/test/e2e/appointments/appointments.e2e-spec.ts
T070  Cypress appointment-lifecycle     — apps/web/cypress/e2e/appointment-lifecycle.cy.ts
T071  Cypress new-patient-and-appt      — apps/web/cypress/e2e/new-patient-and-appointment.cy.ts
T072  Cypress existing-patient-appt     — apps/web/cypress/e2e/existing-patient-appointment.cy.ts
```

### Milestone 5 — frontend components (after the API and React Query hooks exist)

```text
T085  AppointmentModal component + module.css
T086  PatientPicker component + module.css
T087  AppointmentStatusControl component + module.css
```

## Implementation Strategy

### Current focus — Milestone 7.5 (Design System Foundation & UI Polish, next increment)

1. M0, M1, M3, M4, M5, M2, M6, M6.1, **and M7 (i18n / RTL)** are done — the
   marketing homepage + global chrome render under `[locale]/` with full he /
   en parity, every M1–M6.1 surface flows through `useTranslations`, and the
   directional CSS sweep migrated the existing modules to logical properties.
2. Execute Phase 7.3 (T214–T242) following the dependency order documented in
   that section: audit + font-loading note (T214–T215) → tests-first
   (T216–T220) → `tokens.css` extension (T221) + `next/font` wiring (T222) →
   `FadeInOnScroll` primitive (T223) → header refactor cluster (T224–T227)
   in parallel with the marketing refactor cluster (T228–T235) →
   verification (T236–T242).
3. **Stop and validate**: run the M7.5 Independent Test plus the verification
   tasks (T236–T242); confirm `pnpm turbo run typecheck` is clean (typed
   `IntlMessages` augmentation catches missing keys), every Cypress spec
   (`design-tokens.cy.ts`, `site-header-v2.cy.ts`, `home-hero.cy.ts`,
   `feature-grid-bento.cy.ts`, `fade-in-on-scroll.cy.ts`, plus the retargeted
   `homepage.cy.ts` / `global-header.cy.ts`) is green; Lighthouse on `/` and
   `/en` each ≥ 90 / 90 / 90 / 90; `pnpm turbo run build` succeeds with zero
   warnings; T241's two greps (directional CSS + English literals in the
   M7.5-modified components) return ZERO matches; T242's prototype-directory
   removal is committed.
4. Demo: a Hebrew-speaking practitioner visits `/` and sees the bone / ink /
   clay palette with Newsreader serif italics on the hero accent word; the
   six-card bento grid (first card wide) reveals one wave at a time as the
   page scrolls; the `SiteHeader` shows the desktop search pill with the
   `⌘ K` hint and the chip-pair `LanguageSwitcher`; switching to `/en`
   mirrors every layout under `dir="ltr"`; at mobile width the
   `MobileNavDrawer` opens with localized labels; the M7 cookie persistence
   continues to work; the M5 calendar and M6 SOAP / attachment surfaces
   remain unchanged (the authenticated app re-skin is a deliberate M7.5 OUT-
   of-scope item).

### Then — Milestone 7 (i18n & RTL Infrastructure, already complete)

1. M0, M1, M3, M4, M5, M2, M6, and M6.1 are done — auth, tenancy, the
   tenant-scoped Prisma client, the patient mini-CRM (including the attachment
   upload/list/download surface plus the M6.1 secure inline viewer + audit log),
   treatment types, the calendar, the full appointment lifecycle, the
   redesigned pastel homepage with the global auth-aware `SiteHeader`, and the
   M6 SOAP-notes + flattened routing all exist. User Stories 1, 2 (clinical
   notes), and 5 are delivered, with PHI viewing audited.
2. Execute Phase 7.2 (T181–T213) following the dependency order documented in
   the section above: setup + cross-package verification (T181–T183) →
   tests-first (T184–T187) → pure helpers `getDirForLocale`,
   `resolveLocaleFromHeader`, `isSupportedLocale` (T188) → shared `Locale`
   constants + Zod enum (T189) → `next-intl` install + request/routing config +
   `next.config.mjs` plugin wiring + middleware composition (T190–T194) →
   message dictionaries he.json (authoritative) + en.json mirror + typed
   `IntlMessages` augmentation (T195–T197) → App-Router `[locale]` segment +
   `<html lang dir>` wiring (T198–T199) → CSS-logical-properties sweep (T200) →
   `LanguageSwitcher` + header mount (T201–T202) → component refactor sweep
   across Login / Patient List / Calendar / Patient Profile / global chrome /
   marketing (T203–T208) → verification (T209–T213).
3. **Stop and validate**: run the M7 Independent Test plus the verification
   tasks (T209–T213); confirm `packages/utils/src/i18n/i18n.test.ts` is green
   and `packages/utils` coverage stays ≥ 80%; confirm the three new Cypress
   specs (`language-switch.cy.ts`, `rtl-layout.cy.ts`,
   `locale-persistence.cy.ts`) and every updated existing spec are green;
   `pnpm turbo run typecheck` is clean (typed message keys catch typos);
   `pnpm turbo run build` succeeds (next-intl plugin emits its message
   manifest); the T213 follow-up grep returns ZERO matches for both
   directional CSS properties and English string literals in the refactored
   components.
4. Demo: a Hebrew-speaking practitioner signs in to the default URL (`/`),
   sees the entire app in Hebrew with `<html dir="rtl">` (sidebar / header /
   calendar / patient list all visually mirrored), clicks the
   `LanguageSwitcher` in the header, picks English, lands on `/en` with
   `<html dir="ltr">` and every label re-rendered in English; the cookie
   persists the choice across reloads; the M5 calendar's appointment blocks
   reflow correctly in both directions; the M6.1 attachment viewer's modal
   × button mirrors correctly.

### Then — Milestone 8 (Clinic Dashboard) follows M7.5

Once M7.5 ships, execute Phase 7.4 (T243–T271) for the Clinic Dashboard. Every
dashboard widget label (Active Patients, Today's Agenda, Recent Activity,
Quick Actions, the "No appointments today." empty state, the four quick-action
button labels) is added as a translation key in `apps/web/messages/{he,en}.json`
during the dashboard's component tasks (T261–T265), never as an English literal.
Every dashboard widget reuses the M7.5 token set
(`--color-ink`, `--color-clay`, `--color-bone-soft`, `--font-serif`,
`--font-sans-display`, `--radius-xl`, `--shadow-lg`) and the M7.5
`FadeInOnScroll` primitive — there is no retro-skin step.

### Incremental delivery after M8

M7 → M7.5 → M8 → M9 → M10 → M11 → M12, each a shippable vertical slice
continuing the authenticated product surface (M7 i18n unblocks translated UI;
M7.5 lands the final design language so the dashboard inherits it; M8
dashboard surfaces the data; M9 notifications, M10 invoicing, M11 admin, M12
hardening complete the platform).

## Notes

- `[P]` tasks touch different files and have no dependency on an incomplete task.
- `[US1]` maps tasks to spec User Story 1 (Schedule & Manage Appointments) — M4 built its
  treatment-type and calendar foundation; M5 completes the story.
- Constitution Principle V makes tests mandatory — write them first and confirm they fail.
- The status enum uses `SCHEDULED` (not `PENDING`) as the initial `AppointmentStatus`,
  consistent with `data-model.md`, `contracts/appointments.md`, and the already-shipped
  `packages/utils/src/appointment/statusTransitions.ts` reducer. `PENDING` is the initial
  value of the separate `ReminderState` enum, introduced in M9 (was M8, originally M7 —
  shifted twice: once 2026-05-25 midday when Dashboard slotted in as M7, once 2026-05-25
  late afternoon when i18n / RTL slotted in as the new M7).
- A milestone is not "done" until typecheck, every test layer it touches, and the coverage
  gates (`packages/utils` ≥ 80%, `apps/api` controllers/services ≥ 75%) pass.
- M2 (Homepage & Landing Experience) adds no API endpoints, so it has no Supertest API E2E
  layer; it DOES add the `packages/utils` avatar module with Jest unit tests. Its Definition
  of Done is typecheck + `packages/utils` unit tests (coverage ≥ 80%) + the homepage and
  global-header Cypress specs + Lighthouse ≥ 90 (performance, accessibility, SEO).
- Commit after each task or logical group (Conventional Commits).
