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
[`m6.1-design.md`](./m6.1-design.md)). **M7 (Clinic Dashboard) is the current
milestone** — detailed in Phase 7.2 (T181–T209) and architecturally specified in
[`plan.md`](./plan.md) "Addendum: Milestone 7 — Clinic Dashboard" (added
2026-05-25). M8–M11 follow as a dependency-ordered roadmap.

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
| M7 Clinic Dashboard (added 2026-05-25)                 | landing surface for US1+US2+US5    | current     |
| M8 Notifications: Reminders (was M7)                   | US3                                | roadmap     |
| M9 Invoicing Integration (was M8)                      | US4                                | roadmap     |
| M10 System Admin Surface (was M9)                      | US6                                | roadmap     |
| M11 Hardening & Launch Prep (was M10)                  | cross-cutting                      | roadmap     |

---

## Architecture Convention — SPA inside Next.js

Adopted 2026-05-22; governs **all upcoming authenticated features (M6–M11)**.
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

Every new M6–M11 frontend task MUST follow this pattern; task descriptions in
those phases assume it without restating it. (Completed milestones M1–M5 are
left as-is as a historical record; M3/M5 dashboard pages were migrated to this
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

**Depends on**: M1 (auth, tenancy). **Blocks**: M5 (appointments), M9 (treatment-type pricing — was M8 before the 2026-05-25 renumbering).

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
utilities). **Blocks**: M6 (SOAP notes attach to appointments), M7 (dashboard agenda
reads appointments), M8 (reminders target appointments — was M7 before the 2026-05-25
renumbering), M9 (invoices reference appointments — was M8).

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
client). **No dependency on M3–M11** — M2 can still ship independently and in any order
relative to the calendar, CRM, dashboard, and notification milestones.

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
`AppointmentModal`). **Blocks**: M7 (dashboard recent-activity feed reads SOAP
notes), M9 (the M9 PRD Flow #2 "Daily Routine" Cypress spec sequences SOAP-note
creation before invoice generation — was M8 before the 2026-05-25 renumbering).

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
already mounted on the patient profile). **Blocks**: nothing yet (M7 dashboard,
M8 notifications all independent of the audit surface); the `AuditLog` table is
the foundation for future PHI-access audit work in M11 (hardening — was M10
before the 2026-05-25 renumbering).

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

## Phase 7.2: Milestone 7 — Clinic Dashboard (turns `/dashboard` into the clinical control center)

**Goal**: Replace the placeholder `<h1>Dashboard</h1>` at `/dashboard` with the
practitioner's clinical control center: a high-level metrics row, a quick-action
panel, today's agenda, and a recent-activity feed. Read-only aggregation over
existing M3 / M5 / M6 data — no new tables, no new entities, no writes from this
page.

**Detailed design**: see [`plan.md`](./plan.md) "Addendum: Milestone 7 — Clinic
Dashboard". Materializes the implied landing surface for FR-005 (tenant
isolation), FR-008 (calendar overview), FR-017 (patient directory), and
FR-020 (SOAP notes) — no new functional requirements.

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
tokens / dashboard typography), M1 (`TenantContext`, `JwtAuthGuard`).
**Blocks**: nothing — M8 (Notifications), M9 (Invoicing), M10 (Admin) are
independent.

### Constitution enforcement (applies to every task in this phase)

Same enforcement block as M6 / M6.1 (see Constitution v1.2.0). Highlights for M7:

- **Principle II — Separation of Concerns**: every date-range computation in
  `packages/utils/src/dashboard/dateRanges.ts`; the activity-feed merger in
  `packages/utils/src/dashboard/mergeActivityFeed.ts`; **no** inline date math
  inside `DashboardService` or inside any React component; controller is
  routing + DTO binding only.
- **Principle III — SOLID & Simplicity**: three narrow service methods
  (`getMetrics`, `getAgenda`, `getActivity`) — no generic `aggregate(kind, opts)`
  god-method, no combined `/dashboard/overview` endpoint, no per-user widget
  customization.
- **Principle IV — Type Safety**: all DTOs inferred via `z.infer` from
  `packages/shared/src/schemas/dashboard.ts`; activity item is a Zod
  discriminated union (`z.discriminatedUnion('type', […])`); query params
  validated by Zod schemas — no `any`, no casts.
- **Principle V — Test-Backed Delivery**: T184–T186 are written FIRST and must
  FAIL before T187–T201.
- **Principle VI — Multi-Tenant Isolation**: `DashboardService` uses
  `TenantContext`; every Prisma read flows through the existing tenant
  extension (already covers `Patient`, `Appointment`, `SoapNote`); cross-
  clinic probe in `dashboard.e2e-spec.ts` is non-negotiable.
- **Principle VII — Component & Styling Discipline**: `page.tsx` upgraded to a
  thin Server Component shell that exports `metadata` + renders one
  `<DashboardPageClient />`; every widget is its own one-component-per-file
  client component with co-located `*.module.css`; React Query owns server
  state per widget; CSS Modules only.

### Story setup

- [ ] T181 [US-Dashboard] Confirm M7 needs no new npm dependencies — `date-fns-tz`
      already ships from M5 (recurrence math), `@tanstack/react-query` already
      ships from M3, native CSS Grid handles layout. No charting library, no
      icon library beyond the M2-shipped inline SVG primitives.
- [ ] T182 [US-Dashboard] Confirm the project's clinic timezone constant is
      reachable from the API (the existing `Asia/Jerusalem` default used by M5
      recurrence). If it lives only in `packages/utils/src/datetime/`, expose
      a `CLINIC_TIMEZONE` constant from the barrel so `DashboardService` can
      pass it to `dateRanges` helpers without re-deriving it.
- [ ] T183 [US-Dashboard] Verify the existing Prisma tenant extension's
      allow-list already includes `Patient`, `Appointment`, `SoapNote` (it
      does — added in M3 / M5 / M6). M7 adds NO new model, so no extension
      change is required. Add a one-line code comment in the extension noting
      that `DashboardService` reads rely on this allow-list.

### Tests for User Story Dashboard — M7 scope (REQUIRED — Constitution Principle V) ⚠️

> **NOTE: Write these tests FIRST and ensure they FAIL before implementing T187–T201.**

- [ ] T184 [P] [US-Dashboard] Jest unit tests for the date-range helpers in
      `packages/utils/src/dashboard/dateRanges.test.ts` — cover
      `startOfDayInTz` / `endOfDayInTz` (a UTC instant near local midnight
      lands on the correct local day), `startOfWeekInTz` (Monday start —
      explicit choice, document in code comment), `endOfWeekInTz`,
      `startOfMonthInTz`, `endOfMonthInTz` (28/29/30/31-day months), DST
      forward and DST back (US tz used as a fixture so the test is portable;
      `Asia/Jerusalem` covered as the project default); assert ≥ 80% line/
      branch coverage of the module
- [ ] T185 [P] [US-Dashboard] Jest unit tests for the activity-feed merger in
      `packages/utils/src/dashboard/mergeActivityFeed.test.ts` — cover empty
      inputs (`[],[]` → `[]`), single-source dominance (`[a,b,c],[]` → in
      order), interleaving by `occurredAt DESC`, tie-breaking (when two items
      share the same `occurredAt`, the order is stable and deterministic),
      `limit` truncation (input total > limit), `limit > total` returns all
      items, negative / zero limit guarded; assert ≥ 80% coverage
- [ ] T186 [P] [US-Dashboard] API E2E spec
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
- [ ] T187 [P] [US-Dashboard] Cypress spec `apps/web/cypress/e2e/dashboard.cy.ts`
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
- [ ] T188 [P] [US-Dashboard] Cypress spec
      `apps/web/cypress/e2e/dashboard-quick-actions.cy.ts` — log in, land on
      `/dashboard`; for each Quick Action button by `data-cy`
      (`quick-action-new-patient`, `quick-action-schedule-appointment`,
      `quick-action-view-calendar`, `quick-action-patient-list`), click and
      assert `cy.location('pathname')` matches the expected path; for
      Schedule Appointment additionally assert `cy.location('search')`
      contains `new=1`; navigate back to `/dashboard` between assertions
- [ ] T189 [P] [US-Dashboard] Cypress spec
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

- [ ] T190 [US-Dashboard] Implement `dateRanges.ts` in
      `packages/utils/src/dashboard/dateRanges.ts` and export from
      `packages/utils/src/dashboard/index.ts` plus the package barrel — pure
      functions backed by `date-fns-tz`: `startOfDayInTz(date, tz)`,
      `endOfDayInTz(date, tz)`, `startOfWeekInTz(date, tz)` (Monday-start;
      this is a deliberate choice — document in a code comment), `endOf
    WeekInTz`, `startOfMonthInTz`, `endOfMonthInTz`; every function returns
      a `Date` representing the UTC instant of the local boundary; no
      side effects; makes T184 pass
- [ ] T191 [P] [US-Dashboard] Implement `mergeActivityFeed.ts` in
      `packages/utils/src/dashboard/mergeActivityFeed.ts` — pure function
      `mergeActivityFeed<T extends { occurredAt: Date }>(a: T[], b: T[],
    limit: number): T[]` that concatenates, sorts by `occurredAt` desc
      (stable; ties preserve input order), and slices to `limit`;
      `limit` guarded `Math.max(0, limit | 0)`; makes T185 pass
- [ ] T192 [US-Dashboard] Add a `packages/utils/package.json` exports entry
      `"./dashboard": { "import": "./src/dashboard/index.ts", "types":
    "./src/dashboard/index.ts" }` if the build gate fails on the first
      compile of the API service importing the new helpers — mirrors the
      M6.1 `./attachment` subpath pattern, which exists specifically to keep
      the root barrel from pulling node-only modules into the web bundle.
      Verify the same isn't needed pre-emptively if the new `dashboard/` is
      pure ESM with no `node:*` imports (it is — only `date-fns-tz`).

### Shared contracts — `packages/shared` (Principle IV)

- [ ] T193 [P] [US-Dashboard] Add the dashboard schemas to a new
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

- [ ] T194 [US-Dashboard] `DashboardService` in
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
- [ ] T195 [US-Dashboard] `DashboardController` in
      `apps/api/src/dashboard/dashboard.controller.ts` —
      `@Controller('dashboard')` + `@UseGuards(JwtAuthGuard)`;
      `@Get('metrics')`, `@Get('agenda')`, `@Get('activity')` — each method
      is routing + DTO binding ONLY: pipe query params through the
      `ZodValidationPipe(dashboard*QuerySchema)` and delegate to the service.
      No business logic, no inline filtering. Add `@ApiTags('dashboard')`
      and `@ApiResponse` decorators for Swagger
- [ ] T196 [US-Dashboard] `DashboardModule` in
      `apps/api/src/dashboard/dashboard.module.ts` — declare the controller
      and service; import `PrismaModule` (or whichever module exposes the
      tenant-scoped Prisma — match M3 / M5 / M6); register the module in the
      top-level `AppModule` `imports` array

### Frontend — feature folder & React Query hooks (Principle VII)

- [ ] T197 [P] [US-Dashboard] React Query hooks in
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

- [ ] T198 [US-Dashboard] Replace
      `apps/web/src/app/(app)/dashboard/page.tsx` with a thin Server
      Component shell — REMOVE the `'use client'` and the `<h1>Dashboard
    </h1>`; export `metadata = { title: 'Dashboard | ClinicManager' }`
      and the default function returns `<DashboardPageClient />`. The file
      MUST own only `metadata` + route segment config (e.g. `dynamic =
    'force-dynamic'` if needed for auth) — no UI, no state

### Frontend — widgets (Principle VII — one component per file, co-located CSS Modules)

- [ ] T199 [US-Dashboard] `DashboardPageClient` in
      `apps/web/src/features/dashboard/components/DashboardPageClient/
    DashboardPageClient.tsx` + `.module.css` — `'use client'`; renders
      the responsive CSS Grid containing `<MetricsRow />`,
      `<QuickActionsPanel />`, `<AgendaWidget />`, `<ActivityFeed />`; the
      grid is 1-column at `<1024px` and 2-column at `≥1024px` (CSS only — no
      JS breakpoint matching); uses the pastel tokens from
      `apps/web/src/styles/tokens.css` shipped in M2; `data-cy=
    "dashboard-page"`
- [ ] T200 [P] [US-Dashboard] `MetricsRow` +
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
- [ ] T201 [P] [US-Dashboard] `QuickActionsPanel` in
      `apps/web/src/features/dashboard/components/QuickActionsPanel/` +
      `.module.css` — renders four `next/link` `<Link href>` buttons; href
      and `data-cy` values:
      `('/patients/new', 'quick-action-new-patient')`,
      `('/calendar?new=1', 'quick-action-schedule-appointment')`,
      `('/calendar', 'quick-action-view-calendar')`,
      `('/patients', 'quick-action-patient-list')`. Each button is styled
      via the module's `.button` class; no JS click handlers — pure link
      navigation. `data-cy="dashboard-quick-actions"` on the panel
- [ ] T202 [P] [US-Dashboard] `AgendaWidget` +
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
- [ ] T203 [P] [US-Dashboard] `ActivityFeed` +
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

- [ ] T204 [US-Dashboard] Run `pnpm turbo run typecheck` — zero TypeScript
      errors; confirm no `any`, no `as` casts were introduced in the new
      dashboard code (`git diff` of `apps/api/src/dashboard/`,
      `apps/web/src/features/dashboard/`, `packages/utils/src/dashboard/`,
      and `packages/shared/src/schemas/dashboard.ts`)
- [ ] T205 [US-Dashboard] Run `pnpm turbo run test` — the new
      `dateRanges.test.ts` and `mergeActivityFeed.test.ts` suites are green
      and `packages/utils` coverage stays ≥ 80%
- [ ] T206 [US-Dashboard] Run `pnpm --filter api test:e2e` —
      `dashboard.e2e-spec.ts` is green: all five required assertions across
      all three endpoints, the cross-clinic probe with strictly different
      seeded counts, the empty-clinic edge, the soft-deleted-patient edge,
      the cancelled / no-show exclusion, the local-day boundary edge; full
      API suite still green
- [ ] T207 [US-Dashboard] Run `pnpm --filter web test:e2e` —
      `dashboard.cy.ts`, `dashboard-quick-actions.cy.ts`, and
      `dashboard-tenant-isolation.cy.ts` all green; no pre-existing dev-
      suite regressions introduced
- [ ] T208 [US-Dashboard] Run `pnpm turbo run build` — production build
      succeeds with no Webpack / server-client-boundary errors (the
      constitution v1.1.0 final gate). If a barrel pulls a `node:*` module
      into the client bundle through `packages/utils`, fall back to the
      M6.1 subpath-export remedy (`./dashboard` exports entry — see T192).
- [ ] T209 [US-Dashboard] Follow-up grep —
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

### Dependencies within Milestone 7

- T181–T183 (setup / verification) → first.
- T184–T189 (tests) are written next and must FAIL before T190–T203.
- T190 (date-range helper) and T191 (merge helper) block T194 (service),
  which must NOT inline either piece of logic.
- T193 (Zod schemas) blocks T194 (service uses inferred types for return
  shapes) AND T197 (hooks reference response types).
- T194 (service) blocks T195 (controller delegates only).
- T195 + T196 (controller + module) block T197 (React Query hooks need a
  live endpoint).
- T197 (hooks) blocks T199–T203 (widgets consume the hooks).
- T199 (page client) is the integration point — it imports T200–T203 and
  must compose them in the documented grid.
- T198 (page shell rewrite) depends on T199 (the client component exists).
- T204–T209 (verification) run after T203.

### Parallel execution — Milestone 7

#### After T183 (tests)

```text
T184  dateRanges.test.ts                — packages/utils/src/dashboard/
T185  mergeActivityFeed.test.ts         — packages/utils/src/dashboard/
T186  dashboard.e2e-spec.ts             — apps/api/test/e2e/dashboard/
T187  dashboard.cy.ts                   — apps/web/cypress/e2e/
T188  dashboard-quick-actions.cy.ts     — apps/web/cypress/e2e/
T189  dashboard-tenant-isolation.cy.ts  — apps/web/cypress/e2e/
```

#### After T197 (hooks live)

```text
T200  MetricsRow + Skeleton + MetricCard       — features/dashboard/components/MetricsRow/
T201  QuickActionsPanel                        — features/dashboard/components/QuickActionsPanel/
T202  AgendaWidget + Skeleton + AgendaItem     — features/dashboard/components/AgendaWidget/
T203  ActivityFeed + Skeleton + FeedItem       — features/dashboard/components/ActivityFeed/
```

## Roadmap: Milestones M8–M11 (dependency-ordered)

Each is summarized with its goal and independent test; run `/speckit-tasks`
again (or expand this file) when a milestone becomes active to generate its
detailed, executable checklist. M8's detailed tasks will begin at **T210**.
Every milestone inherits the same Constitution enforcement block as M2, M5,
M6, M6.1, and M7.

### Phase 8: Milestone 8 — Notifications: Reminders (US3)

- **Goal**: Transport-agnostic `NotificationService` + `TwilioWhatsAppProvider`; daily
  reminder cron; inbound webhook with signature verification and idempotency; confirmation
  replies transition appointments to `CONFIRMED`. Covers FR-024–FR-029.
- **Independent Test**: Run PRD Flow #4 — seed an appointment, run the reminder cycle, post
  a captured confirmation webhook, and confirm the calendar block flips to confirmed.
- **Depends on**: M5 (appointments).
- **Key tests**: unit (confirm-pattern matcher, signature verifier);
  `notifications.e2e-spec.ts`, `webhooks-twilio.e2e-spec.ts` (idempotency, signature
  failure → 403); `whatsapp-confirm.cy.ts`.

### Phase 9: Milestone 9 — Invoicing Integration (US4)

- **Goal**: `Invoice` + `InvoiceConfig` models; `IInvoiceProvider` adapter with
  `MorningInvoiceProvider`; Generate Receipt from appointment or patient profile; API keys
  encrypted at rest. Covers FR-030–FR-034, FR-037.
- **Independent Test**: Run PRD Flow #2 — treat a patient, write a SOAP note, generate a
  receipt, and confirm the receipt link opens.
- **Depends on**: M5 (appointments), M4 (treatment-type pricing).
- **Key tests**: unit (AES-256-GCM round-trip, `formatILS`); `invoices.e2e-spec.ts`
  (provider timeout → 502, 4xx → 422, tenant probe); `daily-routine.cy.ts`.

### Phase 10: Milestone 10 — System Admin Surface (US6)

- **Goal**: Internal `/admin` area for `SYSTEM_ADMIN` — read-only clinics list, MAU, recent
  webhook errors, failed reminder jobs; role guard + IP allowlist. Covers FR-035, FR-036.
- **Independent Test**: Log in as a System Admin and view the clinics list; confirm a
  `PRACTITIONER` token receives 403 on every `/admin/*` route.
- **Depends on**: M1 (roles). **Best after**: M8 (webhook error data exists).
- **Key tests**: `admin.e2e-spec.ts` (role guard, IP allowlist); `admin-surface.cy.ts`.

### Phase 11: Milestone 11 — Hardening & Launch Prep (cross-cutting)

- **Goal**: Observability (pino, Sentry, `/healthz` + `/readyz`); rate limiting on auth +
  webhook routes; final CI coverage gates; backup + outage runbooks; production deploy.
- **Independent Test**: The full pre-launch gate in `quickstart.md` passes; all four PRD
  Cypress specs green in CI on `main`.
- **Depends on**: M3–M10.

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
- **Phase 7.2 (M7 — Clinic Dashboard)** — current; turns `/dashboard` from a
  placeholder into the clinical control center. Depends on M3 + M5 + M6.
  Blocks nothing.
- **M7** (Clinic Dashboard, added 2026-05-25) depends on M3 + M5 + M6 (read-only
  aggregation over patients, appointments, SOAP notes; no writes) — blocks
  nothing; **M8** (Notifications, was M7) depends on M5; **M9** (Invoicing, was
  M8) depends on M4 + M5; **M10** (Admin, was M9) depends on M1 (best after M8);
  **M11** (Hardening, was M10) depends on M3–M10.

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

### Current focus — Milestone 7 (Clinic Dashboard, next increment)

1. M0, M1, M3, M4, M5, M2, M6, and M6.1 are done — auth, tenancy, the
   tenant-scoped Prisma client, the patient mini-CRM (including the attachment
   upload/list/download surface plus the M6.1 secure inline viewer + audit log),
   treatment types, the calendar, the full appointment lifecycle, the
   redesigned pastel homepage with the global auth-aware `SiteHeader`, and the
   M6 SOAP-notes + flattened routing all exist. User Stories 1, 2 (clinical
   notes), and 5 are delivered, with PHI viewing audited.
2. Execute Phase 7.2 (T181–T209) following the dependency order documented in
   the section above: setup (T181–T183) → tests-first (T184–T189) → pure
   helpers `dateRanges` + `mergeActivityFeed` (T190–T192) → shared Zod schemas
   (T193) → `DashboardService` (T194) using the helpers → `DashboardController`
   (T195) routing only → `DashboardModule` registered in `AppModule` (T196) →
   React Query hooks (T197) → page-shell rewrite (T198) → `DashboardPageClient`
   (T199) → four widgets in parallel (T200–T203) → verification (T204–T209).
3. **Stop and validate**: run the M7 Independent Test plus the verification
   tasks (T204–T209); confirm `dateRanges.test.ts` + `mergeActivityFeed.test.ts`
   are green and `packages/utils` coverage stays ≥ 80%; confirm
   `dashboard.e2e-spec.ts` (five required assertions × three endpoints + the
   dashboard-specific edges) is green; confirm `dashboard.cy.ts`,
   `dashboard-quick-actions.cy.ts`, and `dashboard-tenant-isolation.cy.ts` are
   green; `pnpm turbo run build` succeeds; the T209 grep returns zero matches.
4. Demo: a practitioner signs in and lands on `/dashboard` populated with four
   metric cards (live counts for their clinic), today's agenda showing only
   their own appointments ordered by start time with treatment-type colors and
   patient names, a recent-activity feed interleaving the last 10 patient and
   SOAP-note creations, and four quick-action buttons that each route to the
   correct page. Logging in as a second seeded clinic shows numbers and names
   that share zero rows with the first clinic.

### Incremental delivery after M7

M7 → M8 → M9 → M10 → M11, each a shippable vertical slice continuing the
authenticated product surface (the M7 dashboard surfaces the data; M8
notifications, M9 invoicing, M10 admin, M11 hardening complete the platform).

## Notes

- `[P]` tasks touch different files and have no dependency on an incomplete task.
- `[US1]` maps tasks to spec User Story 1 (Schedule & Manage Appointments) — M4 built its
  treatment-type and calendar foundation; M5 completes the story.
- Constitution Principle V makes tests mandatory — write them first and confirm they fail.
- The status enum uses `SCHEDULED` (not `PENDING`) as the initial `AppointmentStatus`,
  consistent with `data-model.md`, `contracts/appointments.md`, and the already-shipped
  `packages/utils/src/appointment/statusTransitions.ts` reducer. `PENDING` is the initial
  value of the separate `ReminderState` enum, introduced in M8 (was M7 before the
  2026-05-25 renumbering).
- A milestone is not "done" until typecheck, every test layer it touches, and the coverage
  gates (`packages/utils` ≥ 80%, `apps/api` controllers/services ≥ 75%) pass.
- M2 (Homepage & Landing Experience) adds no API endpoints, so it has no Supertest API E2E
  layer; it DOES add the `packages/utils` avatar module with Jest unit tests. Its Definition
  of Done is typecheck + `packages/utils` unit tests (coverage ≥ 80%) + the homepage and
  global-header Cypress specs + Lighthouse ≥ 90 (performance, accessibility, SEO).
- Commit after each task or logical group (Conventional Commits).
