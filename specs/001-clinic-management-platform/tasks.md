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
M3, and M4 are complete. **M2 (Public Marketing Site) is intentionally deferred** at the
user's request. Work proceeds to **M5 (Appointment Lifecycle & Booking Engine)**, which is
the fully detailed, immediately executable phase below and which **completes User Story 1**.
M6–M10 follow as a dependency-ordered roadmap.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependency on an incomplete task)
- **[Story]**: User story the task serves (US1 = Schedule & Manage Appointments, etc.)
- Every task names an exact file path

## Milestone ↔ User Story map

| Milestone                                     | Spec user story                    | Status      |
| --------------------------------------------- | ---------------------------------- | ----------- |
| M0 Bootstrap                                  | (infrastructure)                   | ✅ complete |
| M1 Auth, Tenancy, User & Clinic               | US5 (account access), foundational | ✅ complete |
| M2 Public Marketing Site                      | US5 (marketing)                    | ⏸ DEFERRED  |
| M3 Patient Mini-CRM                           | US2                                | ✅ complete |
| M4 Treatment Types & Calendar Foundation      | US1 (foundation)                   | ✅ complete |
| **M5 Appointment Lifecycle & Booking Engine** | **US1 (completes)**                | **current** |
| M6 SOAP Notes & Attachments                   | US2 (clinical notes)               | roadmap     |
| M7 Notifications: Reminders                   | US3                                | roadmap     |
| M8 Invoicing Integration                      | US4                                | roadmap     |
| M9 System Admin Surface                       | US6                                | roadmap     |
| M10 Hardening & Launch Prep                   | cross-cutting                      | roadmap     |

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

## Phase 5: Milestone 5 — Appointment Lifecycle & Booking Engine (User Story 1, Priority P1) 🎯 COMPLETES US1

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
utilities). **Blocks**: M6 (SOAP notes attach to appointments), M7 (reminders target
appointments), M8 (invoices reference appointments).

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

## Roadmap: Milestones M6–M10 (dependency-ordered)

These phases follow M5. Each is summarized with its goal and independent test; run
`/speckit-tasks` again (or expand this file) when a milestone becomes active to generate its
detailed, executable checklist. M6's detailed tasks will begin at **T094**. Every milestone
inherits the same Constitution enforcement block as M5.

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
- **Phase 4 (M4)** — ✅ complete; depended only on M1.
- **Phase 5 (M5)** — current; depends on M3 (patients) + M4 (treatment types, calendar).
- **M6** depends on M3 + M5; **M7** depends on M5; **M8** depends on M4 + M5;
  **M9** depends on M1 (best after M7); **M10** depends on M3–M9.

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

### Current focus — Milestone 5 (next increment)

1. M0, M1, M3, and M4 are done — auth, tenancy, the tenant-scoped Prisma client, the patient
   mini-CRM, treatment types, and the calendar foundation all exist.
2. Complete Phase 5 (T067–T093) to ship live appointment CRUD, drag-and-drop rescheduling,
   recurrence, double-booking prevention, and the status state machine — completing US1.
3. **Stop and validate**: run the M5 Independent Test and the four verification tasks
   (T090–T093); confirm the coverage gates.
4. Demo: a practitioner can book, reschedule, resize, confirm, and cancel appointments on a
   live color-coded calendar — User Story 1 is fully delivered.

### Incremental delivery after M5

M5 → M6 → M7 → M8 → M9 → M10, each a shippable vertical slice. M2 (marketing site) is
slotted back in whenever the user chooses — it has no code dependency on M3+.

## Notes

- `[P]` tasks touch different files and have no dependency on an incomplete task.
- `[US1]` maps tasks to spec User Story 1 (Schedule & Manage Appointments) — M4 built its
  treatment-type and calendar foundation; M5 completes the story.
- Constitution Principle V makes tests mandatory — write them first and confirm they fail.
- The status enum uses `SCHEDULED` (not `PENDING`) as the initial `AppointmentStatus`,
  consistent with `data-model.md`, `contracts/appointments.md`, and the already-shipped
  `packages/utils/src/appointment/statusTransitions.ts` reducer. `PENDING` is the initial
  value of the separate `ReminderState` enum, introduced in M7.
- A milestone is not "done" until typecheck, all three test layers, and the coverage gates
  (`packages/utils` ≥ 80%, `apps/api` controllers/services ≥ 75%) pass.
- Commit after each task or logical group (Conventional Commits).
