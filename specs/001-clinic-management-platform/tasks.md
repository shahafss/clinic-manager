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

**Organization**: Tasks follow the milestone plan in the repository root `plan.md`. M0 and
M1 are already complete. **M2 (Public Marketing Site) is intentionally deferred** at the
user's request; work proceeds directly to **M3 (Patient Mini-CRM)**, which is the fully
detailed, immediately executable phase below. M4–M10 follow as a dependency-ordered roadmap.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependency on an incomplete task)
- **[Story]**: User story the task serves (US2 = Patient Mini-CRM, etc.)
- Every task names an exact file path

## Milestone ↔ User Story map

| Milestone                                 | Spec user story                    | Status                    |
| ----------------------------------------- | ---------------------------------- | ------------------------- |
| M0 Bootstrap                              | (infrastructure)                   | ✅ complete               |
| M1 Auth, Tenancy, User & Clinic           | US5 (account access), foundational | ✅ complete               |
| M2 Public Marketing Site                  | US5 (marketing)                    | ⏸ DEFERRED                |
| **M3 Patient Mini-CRM**                   | **US2**                            | ▶ active — detailed below |
| M4 Treatment Types & Calendar Foundation  | supports US1                       | roadmap                   |
| M5 Appointment CRUD + Recurrence + Status | US1                                | roadmap                   |
| M6 SOAP Notes & Attachments               | US2 (clinical notes)               | roadmap                   |
| M7 Notifications: Reminders               | US3                                | roadmap                   |
| M8 Invoicing Integration                  | US4                                | roadmap                   |
| M9 System Admin Surface                   | US6                                | roadmap                   |
| M10 Hardening & Launch Prep               | cross-cutting                      | roadmap                   |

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

## Phase 3: Milestone 3 — Patient Mini-CRM (User Story 2, Priority P2) ▶ ACTIVE

**Goal**: Deliver a searchable patient directory, patient profiles with personal details,
and file attachments. Covers FR-015, FR-017, FR-018, FR-021, FR-022, FR-023 from the spec.
(Appointment history on the profile is a placeholder until M5; SOAP notes arrive in M6.)

**Independent Test**: As an authenticated practitioner, create several patients, search the
directory by partial name and by phone, open a profile, edit it, upload a file attachment,
and soft-delete a patient — confirming the deleted patient leaves the directory and a
re-fetch returns 404.

### Constitution enforcement (applies to every task in this phase)

- **Principle II — Separation of Concerns**: phone normalization and any date/format logic
  live in `packages/utils`; controllers and React components contain NO inline business
  logic. Verified by ESLint `no-restricted-syntax` / `boundaries`.
- **Principle III — SOLID & Simplicity**: one `PatientModule`; controller → service →
  Prisma layering; no speculative abstractions.
- **Principle IV — Type Safety**: no `any`, no type casting; all DTO/contract types are
  inferred from Zod schemas in `packages/shared` via `z.infer`.
- **Principle V — Test-Backed Delivery**: unit tests (utils ≥ 80%), Supertest E2E with the
  five required assertions (api ≥ 75%), and a Cypress flow spec — written FIRST.
- **Principle VI — Multi-Tenant Isolation**: every query is `clinicId`-scoped via
  `TenantContext`; a cross-tenant probe test is mandatory.
- **Principle VII — Component & Styling Discipline**: Server Components by default,
  `"use client"` only where state/events require it; one component per `.tsx` file;
  co-located `*.module.css`; CSS Modules only; design values via `tokens.css` variables.

### Story setup

- [ ] T009 [US2] Add a MinIO (S3-compatible) service to `docker-compose.yml` for local attachment storage, and document the object-storage env vars (`STORAGE_ENDPOINT`, `STORAGE_BUCKET`, `STORAGE_ACCESS_KEY`, `STORAGE_SECRET_KEY`) in `.env.example`
- [ ] T010 [P] [US2] Add and validate the object-storage env vars in the `@nestjs/config` schema in `apps/api/src/config/`

### Tests for User Story 2 (REQUIRED — Constitution Principle V) ⚠️

> **NOTE: Write these tests FIRST and ensure they FAIL before implementing T014–T034.**

- [ ] T011 [P] [US2] Unit tests for `normalizeE164` in `packages/utils/src/phone/normalizeE164.test.ts` — exhaustive cases: Israeli local format, Israeli international format, malformed input, empty string; covers ≥ 80% lines/branches
- [ ] T012 [P] [US2] API E2E spec `apps/api/test/e2e/patients/patients.e2e-spec.ts` proving all five required assertions — (1) auth guard: no/invalid token → 401; (2) tenant isolation: clinic A gets 404 for clinic B's patient on every route; (3) DTO validation: invalid phone/email/missing name → 400; (4) happy path: full CRUD round-trip; (5) edge cases: soft-delete then re-fetch → 404, search pagination + case-insensitive name match + phone match, attachment presign MIME-allowlist + size-cap rejection
- [ ] T013 [P] [US2] Cypress spec `apps/web/cypress/e2e/patients-crud.cy.ts` — create patient → search → open profile → edit → upload attachment → soft-delete; asserts visible outcomes only, no snapshot assertions

### Pure logic — `packages/utils` (Principle II)

- [ ] T014 [P] [US2] Implement the pure `normalizeE164(input: string): string` function in `packages/utils/src/phone/normalizeE164.ts` and export it from `packages/utils/src/phone/index.ts` — no I/O, no `Date.now()`, deterministic; makes T011 pass

### Shared contracts — `packages/shared` (Principle IV)

- [ ] T015 [P] [US2] Patient Zod schemas (`createPatientSchema`, `updatePatientSchema`, `patientQuerySchema`, `patientResponseSchema`) in `packages/shared/src/schemas/patient.ts`; export inferred types via `z.infer` — no hand-written interfaces, no `any`
- [ ] T016 [P] [US2] Attachment Zod schemas (`presignRequestSchema` with a MIME allowlist + max `sizeBytes`, `presignResponseSchema`, `attachmentResponseSchema`) in `packages/shared/src/schemas/attachment.ts`

### Data layer — `packages/db` (Principle VI)

- [ ] T017 [US2] Add the `Patient` and `Attachment` models to `packages/db/prisma/schema.prisma` — `Patient` carries `clinicId`, `deletedAt` (soft delete), and indexes `[clinicId, fullName]` and `[clinicId, phoneE164]`; `Attachment` relates to `Patient` with `storageKey`, `mimeType`, `sizeBytes`
- [ ] T018 [US2] Create and apply the Prisma migration via `pnpm --filter @clinic/db prisma migrate dev`, and add `Patient`/`Attachment` to `packages/db/prisma/seed.ts` demo data
- [ ] T019 [US2] Extend the tenant Prisma extension in `apps/api/src/common/tenant/` so `Patient` and `Attachment` reads/writes are auto-scoped to `clinicId` and soft-deleted patients are excluded by default

### API — `apps/api/src/patients` (Principles II, III, VI)

- [ ] T020 [US2] `StorageService` in `apps/api/src/common/storage/storage.service.ts` — presigned-PUT URL generation against the S3-compatible store; MIME-allowlist and size-cap guard helpers
- [ ] T021 [US2] `PatientService` in `apps/api/src/patients/patient.service.ts` — list (paginated, case-insensitive name + phone search), get-by-id, create, update, soft-delete; reads `clinicId` from `TenantContext`; calls `normalizeE164` from `packages/utils` (no inline phone logic)
- [ ] T022 [P] [US2] Patient + attachment DTOs via `createZodDto` from the `packages/shared` schemas in `apps/api/src/patients/dto/`
- [ ] T023 [US2] `PatientController` in `apps/api/src/patients/patient.controller.ts` — implements the routes in `contracts/patients.md` (`GET/POST/PATCH/DELETE /patients`, `GET /patients/:id`); routing, DTO binding, and Swagger decorators ONLY — all logic delegated to `PatientService`
- [ ] T024 [US2] Attachment endpoints in the controller/service — `POST /patients/:id/attachments/presign` and `GET /patients/:id/attachments`, validated against the T016 schemas
- [ ] T025 [US2] `PatientModule` in `apps/api/src/patients/patient.module.ts`; register it in `apps/api/src/app.module.ts`

### Frontend — `apps/web` (Principle VII)

- [ ] T026 [US2] React Query patient hooks (list/search, get-by-id, create, update, soft-delete, attachment presign) in `apps/web/src/features/patients/api/usePatients.ts` — server state via React Query, NO `useEffect` data fetching
- [ ] T027 [P] [US2] `PatientTable` component + co-located `PatientTable.module.css` in `apps/web/src/features/patients/components/PatientTable/` — one component per file
- [ ] T028 [P] [US2] `PatientSearch` client component (`"use client"` — input state) + `PatientSearch.module.css` in `apps/web/src/features/patients/components/PatientSearch/`
- [ ] T029 [P] [US2] `PatientForm` client component (React Hook Form + Zod resolver importing the `packages/shared` schema) + `PatientForm.module.css` in `apps/web/src/features/patients/components/PatientForm/`
- [ ] T030 [P] [US2] `PatientProfile` component (personal details + appointment-history placeholder slot) + `PatientProfile.module.css` in `apps/web/src/features/patients/components/PatientProfile/`
- [ ] T031 [P] [US2] `AttachmentUploader` client component (presigned-PUT upload) + `AttachmentUploader.module.css` in `apps/web/src/features/patients/components/AttachmentUploader/`
- [ ] T032 [US2] `/dashboard/patients` route — Server Component shell composing `PatientTable` + `PatientSearch` in `apps/web/src/app/(dashboard)/patients/page.tsx`
- [ ] T033 [US2] `/dashboard/patients/[id]` route — Server Component composing `PatientProfile`, `PatientForm`, and `AttachmentUploader` in `apps/web/src/app/(dashboard)/patients/[id]/page.tsx`
- [ ] T034 [P] [US2] Audit all M3 components: confirm every color/spacing/radius value references a `var(--…)` token from `apps/web/src/styles/tokens.css` — no hard-coded hex or px, no inline `style` literals, no CSS-in-JS imports

### Verification (Principle V — milestone Definition of Done)

- [ ] T035 [US2] Run `pnpm turbo run typecheck` — zero errors; confirm no `any` and no type casts were introduced
- [ ] T036 [US2] Run `pnpm --filter api test:e2e` — `patients.e2e-spec.ts` green; `apps/api` controllers/services coverage ≥ 75%
- [ ] T037 [US2] Run `pnpm turbo run test` — `normalizeE164` unit tests green; `packages/utils` coverage ≥ 80%
- [ ] T038 [US2] Run `pnpm --filter web test:e2e` — `patients-crud.cy.ts` green

**Checkpoint**: User Story 2 (Patient Mini-CRM) is independently functional and fully
tested. The patient directory, profiles, and attachments work end to end.

---

## Roadmap: Milestones M4–M10 (dependency-ordered)

These phases follow M3. Each is summarized with its goal and independent test; run
`/speckit-tasks` again (or expand this file) when a milestone becomes active to generate its
detailed, executable checklist. Every milestone inherits the same Constitution enforcement
block as M3.

### Phase 4: Milestone 4 — Treatment Types & Calendar Foundation (supports US1)

- **Goal**: `TreatmentType` CRUD (name, default duration, color, optional price) seeded on
  signup; FullCalendar weekly/daily read-only views rendering color-coded mock data with
  correct `Asia/Jerusalem` timezone handling. Covers FR-012, FR-013, FR-014.
- **Independent Test**: Define treatment types, load `/dashboard`, and confirm the weekly
  view renders the correct number of color-coded blocks at the correct local times.
- **Depends on**: M1. **Blocks**: M5.
- **Key tests**: unit (`packages/utils/date` timezone/range, DST boundaries);
  `treatment-types.e2e-spec.ts` (five assertions, duplicate-name → 409);
  `calendar-renders.cy.ts`.

### Phase 5: Milestone 5 — Appointment CRUD + Recurrence + Status (US1)

- **Goal**: `Appointment` + `RecurrenceRule` models; New Appointment modal with nested
  Create-New-Patient; drag-and-drop reschedule/resize; RRULE recurrence; status state
  machine via a pure reducer in `packages/utils`. Covers FR-008–FR-011, FR-016.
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
  endpoints. To be scheduled after M3 (or later) by re-running `/speckit-tasks`.

---

## Dependencies & Execution Order

### Phase dependencies

- **Phase 1 Setup (M0)** — ✅ complete.
- **Phase 2 Foundational (M1)** — ✅ complete; unblocked all user stories.
- **Phase 3 (M3)** — active; depends only on M1. **No dependency on the deferred M2.**
- **M4** depends on M1; **M5** depends on M3 + M4; **M6** depends on M3 + M5;
  **M7** depends on M5; **M8** depends on M4 + M5; **M9** depends on M1 (best after M7);
  **M10** depends on M3–M9.

### Within Milestone 3

- Tests (T011–T013) are written FIRST and must FAIL before implementation.
- Story setup (T009–T010) → pure logic (T014) → shared schemas (T015–T016) →
  data layer (T017–T019) → API (T020–T025) → frontend (T026–T034) → verification (T035–T038).
- T021 (service) depends on T014 (utils), T015 (schemas), T019 (tenant scoping).
- T023–T024 (controller) depend on T021 (service) and T022 (DTOs).
- Frontend tasks (T026–T034) depend on the API (T023–T025) being available.

## Parallel Execution Examples

### Milestone 3 — tests (after T009–T010)

```text
T011  Unit tests for normalizeE164        — packages/utils/src/phone/normalizeE164.test.ts
T012  API E2E spec for patients           — apps/api/test/e2e/patients/patients.e2e-spec.ts
T013  Cypress spec patients-crud          — apps/web/cypress/e2e/patients-crud.cy.ts
```

### Milestone 3 — shared contracts

```text
T015  Patient Zod schemas                 — packages/shared/src/schemas/patient.ts
T016  Attachment Zod schemas              — packages/shared/src/schemas/attachment.ts
```

### Milestone 3 — frontend components (after the API is available)

```text
T027  PatientTable component + module.css
T028  PatientSearch component + module.css
T029  PatientForm component + module.css
T030  PatientProfile component + module.css
T031  AttachmentUploader component + module.css
```

## Implementation Strategy

### Current focus — Milestone 3 (MVP increment)

1. M0 + M1 are done — authentication, tenancy, and the tenant-scoped Prisma client exist.
2. Complete Phase 3 (T009–T038) to ship the Patient Mini-CRM.
3. **Stop and validate**: run the M3 Independent Test and the four verification tasks
   (T035–T038); confirm coverage gates.
4. Demo: a practitioner can manage patients end to end.

### Incremental delivery after M3

M3 → M4 → M5 → M6 → M7 → M8 → M9 → M10, each a shippable vertical slice. M2 (marketing
site) is slotted back in whenever the user chooses — it has no code dependency on M3+.

## Notes

- `[P]` tasks touch different files and have no dependency on an incomplete task.
- `[US2]` maps tasks to spec User Story 2 (Patient Mini-CRM).
- Constitution Principle V makes tests mandatory — write them first and confirm they fail.
- A milestone is not "done" until typecheck, all three test layers, and the coverage gates
  (`packages/utils` ≥ 80%, `apps/api` controllers/services ≥ 75%) pass.
- Commit after each task or logical group (Conventional Commits).
