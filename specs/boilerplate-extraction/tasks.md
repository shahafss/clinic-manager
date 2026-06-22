# Boilerplate Extraction — Tasks

**Plan:** [plan.md](./plan.md) · **Status:** DRAFT — awaiting review (execute nothing yet)

Conventions: `[P]` = parallelisable (different files, no ordering dependency).
Each task lists explicit paths. **Phases are sequential** — finish + (where noted)
typecheck a phase before the next. Deletions come before renames so there is less
code to sweep.

---

## Phase 0 — Safety net

- [ ] **T001** Confirm the working tree is clean and you are on `extract-boilerplate`.
  Create a checkpoint commit/tag so the whole extraction can be rolled back atomically.
- [ ] **T002** Re-confirm guardrails (plan §3). Do **not** run
  `.specify/scripts/bash/setup-plan.sh` on this branch — it overwrites
  `specs/001-clinic-management-platform/plan.md`.

---

## Phase 1 — Backend deletions (`apps/api`)

Delete each module dir (controller + service + module + `dto/`) **and** its E2E spec.

- [ ] **T010 [P]** Delete `apps/api/src/patients/` + `apps/api/test/e2e/patients/`.
- [ ] **T011 [P]** Delete `apps/api/src/appointments/` + `apps/api/test/e2e/appointments/`.
- [ ] **T012 [P]** Delete `apps/api/src/treatment-types/` + `apps/api/test/e2e/treatment-types/`.
- [ ] **T013 [P]** Delete `apps/api/src/soap-notes/` + `apps/api/test/e2e/soap-notes/`.
- [ ] **T014 [P]** Delete `apps/api/src/dashboard/` + `apps/api/test/e2e/dashboard/`.
- [ ] **T015 [P]** Delete `apps/api/src/common/storage/`.
- [ ] **T016 [P]** Delete `apps/api/src/common/audit/`.
- [ ] **T017** Edit `apps/api/src/app.module.ts`: remove the imports and
  `imports[]` entries for `PatientModule`, `TreatmentTypeModule`,
  `AppointmentModule`, `DashboardModule`, `SoapNoteModule`. Leave Throttler,
  Logger, Database, Schedule, Tenant, Auth, Health, Maintenance, TestUtilities.
- [ ] **T018** Edit `apps/api/src/test-utilities/*` — rewrite seed/reset helpers
  to create only an Organization + demo User (drop clinic/patient/appointment seeding).
- [ ] **T019** Edit `apps/api/src/auth/auth.service.ts`: in `signup()` and
  `loginWithGoogle()`, replace the `tx.clinic.create({ … treatmentTypes })` block
  with `tx.organization.create({ name, timezone?, locale? })`; drop the treatment
  seed. (Field rename happens in Phase 4 — for now keep `clinicId` references compiling.)

> **Gate G1:** `pnpm --filter api typecheck` — expect only errors that trace to the
> Prisma rename still pending (Phase 4). Backend module graph must otherwise resolve.

---

## Phase 2 — Database (`packages/db`)

- [ ] **T020** Edit `packages/db/prisma/schema.prisma`:
  delete models `Patient`, `Attachment`, `TreatmentType`, `Appointment`,
  `RecurrenceRule`, `SoapNote`, `AuditLog` and enums `AppointmentStatus`,
  `AuditAction`. Rename `Clinic` → `Organization`; strip its relations to deleted
  models (keep `users`). On `User`, rename `clinicId`→`organizationId` /
  `clinic`→`organization`, drop `appointments`/`authoredSoapNotes`/`auditLogs`.
  Keep `RefreshToken`, `PasswordResetToken`, `UserRole`.
- [ ] **T021** (O1, optional) Rename `UserRole` values `PRACTITIONER→MEMBER`,
  `SYSTEM_ADMIN→ADMIN`; update the `User.role` default.
- [ ] **T022** Rewrite `packages/db/prisma/seed.ts` to create one Organization +
  one demo User (`demo@boilerplate.test`) and nothing else.
- [ ] **T023** Migration (O4): regenerate a clean baseline migration
  (`pnpm --filter @repo/db prisma migrate dev --name boilerplate_baseline` after
  the scope rename, or `@clinic/db` if run before Phase 5). Run
  `prisma generate`. Verify the client has no `patient`/`appointment` models.

---

## Phase 3 — Shared & Utils packages

- [ ] **T030 [P]** Delete `packages/shared/src/schemas/{appointment,attachment,dashboard,patient,soap-note,treatment-type}.ts`; prune `packages/shared/src/schemas/index.ts` re-exports. Keep `api-error.ts`.
- [ ] **T031 [P]** Edit `packages/shared/src/auth/schemas.ts`: `clinicName` →
  `organizationName` (label + min message); `AuthSuccess.user.clinicId` →
  `organizationId`; keep `timezone`/`locale`. (Align `role` enum with T021 if taken.)
- [ ] **T032 [P]** Delete utils dirs `packages/utils/src/{appointment,attachment,calendar,dashboard,soap,treatment-type,storage}/`; prune `packages/utils/src/index.ts` barrel. Keep `date`, `money`, `avatar`, `i18n`, `phone`.
- [ ] **T033** Delete the matching `*.test.ts` for every util removed in T032 (they live alongside the deleted files — confirm none remain orphaned).

---

## Phase 4 — `clinicId → organizationId` codemod (~52 files)

Run **after** the Prisma rename (T020) so generated types line up.

- [ ] **T040** Repo-wide rename in `apps/api/src`, `packages/shared/src`,
  `packages/db/src`, and web consumers: `clinicId`→`organizationId`,
  `clinic`→`organization` (as field/var/relation names). Hot spots:
  `auth.service.ts` (`buildAuthSuccess`, `getMe`, JWT payload), `jwt.strategy.ts`,
  `auth/decorators/current-user.decorator.ts` (`JwtPayload`),
  `common/tenant/{tenant.context,tenant.interceptor,tenant-prisma}.ts`,
  `features/auth/api/useCurrentUser` + any UI reading `user.clinicId`.
- [ ] **T041** Manually review the codemod diff for false positives (e.g. the word
  "clinic" inside comments/marketing copy handled separately in Phase 6).

> **Gate G2:** `pnpm turbo run typecheck` — must be **zero** errors now.

---

## Phase 5 — Frontend deletions & nav (`apps/web`)

- [ ] **T050 [P]** Delete routes `app/[locale]/(app)/{patients,calendar,treatment-types}/` (incl. nested `new/`, `[id]/`).
- [ ] **T051 [P]** Delete feature dirs `features/{patients,calendar,appointments,treatment-types,soap-notes}/`.
- [ ] **T052 [P]** Delete `components/GlobalPatientSearch/` + `components/GlobalPatientSearchResults/`.
- [ ] **T053** Dashboard surgery in `features/dashboard/`: keep generic atoms
  (`Icon`, `Avatar`, `Delta`, `StatusChip`); delete all `components/*Tile.tsx`,
  `ActionGroup`, `AgendaRow`, `Legend`, `QuickActionButton`, `RevenueTile`,
  `TreatmentMixTile`, `charts/*`, every `hooks/use*.ts`, `placeholderData.ts`,
  `widgetConfig.ts`, `skeletons/*`.
- [ ] **T054** (O2) Relocate `Icon` (+ `Avatar`) to `components/ui/`; update importers.
- [ ] **T055** Rebuild `features/dashboard/DashboardPageClient.tsx` as a generic
  placeholder; update `app/.../dashboard/{page,loading}.tsx` accordingly.
- [ ] **T056** Edit `components/AppHeader/AppHeader.tsx`: `APP_NAV_ITEMS` → Dashboard
  (+ Settings if O3); remove `GlobalPatientSearch` import/render; fix `Icon` import path.
- [ ] **T057** Edit `components/AppHeader/MobileNavDrawer.tsx`: same nav reduction.
- [ ] **T058** (O3, optional) Scaffold a thin generic `app/[locale]/(app)/settings/` route + `SettingsPageClient`.
- [ ] **T059** Delete Cypress specs for removed features; keep + green the auth/marketing/header specs (the header spec asserts nav items — update its expectations).

---

## Phase 6 — Re-branding & i18n

- [ ] **T060 [P]** `apps/web/messages/en.json` & `he.json`: set `dashboard.brand`
  → `"SaaS Boilerplate"`; delete namespaces `patients`, `calendar`, `appointments`,
  `treatmentTypes`; prune clinic nav keys + widget copy under `dashboard`.
- [ ] **T061 [P]** Neutralise `auth` + `marketing` copy in both locales
  (`Clinic name`→`Organization name`, "Sign in to your clinic account"→generic,
  Hebrew `קליניקה`/`מרפאה` → neutral). Keep keys, change values only.
- [ ] **T062** Global find/replace `"Clinic Manager"`/`"ClinicManager"` →
  `"SaaS Boilerplate"` across `README.md`, root + app `package.json` descriptions,
  `apps/web` root `metadata.title`, manifest/HTML `<title>`. Hebrew brand strings too.

---

## Phase 7 — `@clinic/* → @repo/*` scope codemod (~129 files + 7 manifests)

Run **last** so prior phases don't fight the rename.

- [ ] **T070** Rename the `name` field in all `package.json`:
  `@clinic/{ui,config,shared,db,utils,web,api}` → `@repo/...`.
- [ ] **T071** Global replace `@clinic/` → `@repo/` across all `.ts`/`.tsx` imports
  and any `tsconfig`/`jest`/`turbo` path references that hardcode the scope.
- [ ] **T072** `pnpm install` to relink the workspace graph.

---

## Phase 8 — Verification gates (DoD — plan §8, run in order)

- [ ] **T080** `pnpm turbo run typecheck` — zero errors.
- [ ] **T081** `pnpm --filter api test:e2e` — auth, health, **tenant-isolation**
  (renamed `organizationId`) green; deleted-feature specs gone.
- [ ] **T082** `pnpm --filter web test:e2e` — auth/marketing/header Cypress green.
- [ ] **T083** `pnpm turbo run build` — **must succeed** (catches client/server
  boundary + bundling breakage).
- [ ] **T084** Manual smoke (`pnpm dev`): signup → Organization+User created;
  login; password-reset email via Resend; `/dashboard` placeholder renders; nav
  shows Dashboard (+ Settings).
- [ ] **T085** Final commit; optionally squash the extraction into one commit.

---

## Dependency Graph (summary)

```
T001 → Phase 1 (T010–T019) ──┐
        Phase 2 (T020–T023) ─┤→ Phase 4 rename (T040–T041) → G2 typecheck
        Phase 3 (T030–T033) ─┘                                   │
                                                                 ▼
                       Phase 5 frontend (T050–T059) → Phase 6 i18n (T060–T062)
                                                                 │
                                                                 ▼
                                  Phase 7 scope codemod (T070–T072)
                                                                 │
                                                                 ▼
                                  Phase 8 gates (T080–T085)
```

Within a phase, `[P]` tasks run together; phases are ordered. Deletions (1–3, 5)
before renames (4, 7); both renames precede the final build gate.
