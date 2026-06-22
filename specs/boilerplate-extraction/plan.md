# Boilerplate Extraction — Implementation Plan

**Feature dir:** `specs/boilerplate-extraction/`
**Status:** DRAFT — awaiting review (no code changes made yet)
**Created:** 2026-06-21
**Branch:** `extract-boilerplate`

> ⚠️ This is a **deletion / refactor** plan, not a feature build. It strips all
> clinic-specific business logic from the repository so it can serve as a generic
> **SaaS Boilerplate**, while keeping the core infrastructure (Auth, Mailer,
> Users, multi-tenancy, DB setup, Next.js routing, Heartwood UI) intact.

---

## 1. Summary & Goal

Turn ClinicManager into a reusable SaaS starter by removing the domain (Patients,
Appointments, Treatment Types, SOAP Notes, Attachments, the clinic Dashboard) and
re-branding "Clinic Manager" → "SaaS Boilerplate" everywhere, including both
locales. The auth stack, mailer (Resend), multi-tenancy, Heartwood design system,
and the Next.js app shell survive untouched in behaviour.

## 2. Resolved Decisions (from review)

| # | Decision | Choice | Consequence |
|---|----------|--------|-------------|
| D1 | The `Clinic` multi-tenancy anchor | **Rename `Clinic` → `Organization`** | Multi-tenancy stays fully intact. `clinicId` → `organizationId` across JWT, `TenantContext`, interceptor, tenant-Prisma extension, services, schemas. Auth flow is structurally unchanged — only renamed. |
| D2 | The `@clinic/*` package scope | **Rename `@clinic/*` → `@repo/*`** | Global codemod across all `package.json` names + ~129 import sites. |

## 3. Guardrails — DO NOT TOUCH (hard constraints)

- **Auth flow logic** — login, signup, refresh-token rotation/grace, lockout,
  Google OAuth, password reset. (We *rename* `clinicName`→`organizationName` and
  drop the demo `treatmentTypes` seed inside signup, but the control flow,
  hashing, token rotation, and grace-window logic stay byte-for-byte equivalent.)
- **Resend / Mailer integration** — `apps/api/src/mailer/*` untouched.
- **Generic `User` logic**, `RefreshToken`, `PasswordResetToken`.
- **Heartwood UI** — `@repo/ui` (formerly `@clinic/ui`) component source,
  `apps/web/src/components/ui/*`, `apps/web/src/styles/design-system/*`,
  `tailwind.config.ts`. No restyling, no token changes.
- **Generic hooks / providers** — `QueryProvider`, `Toast`, `LanguageSwitcher`,
  `NavigationProgress`, `RouteLoadingSpinner`, `useCurrentUser`, i18n routing.
- **The original clinic master plan** — `specs/001-clinic-management-platform/**`
  and all other `specs/00*` / `specs/01*` dirs are **read-only history**. Do not
  edit or delete them. (Note: the speckit `setup-plan.sh` script tried to clobber
  `specs/001-.../plan.md` during planning; it was restored from git. Do **not**
  re-run that script on this branch.)

## 4. Codebase Audit

### 4.1 Database (Prisma — `packages/db/prisma/schema.prisma`)

**KEEP (generic, with renames):**

| Model / enum | Action |
|--------------|--------|
| `Clinic` | **Rename → `Organization`**. Drop all relations to deleted models (`patients`, `attachments`, `treatmentTypes`, `appointments`, `recurrenceRules`, `auditLogs`, `soapNotes`). Keep `id`, `name`, `timezone`, `locale`, `createdAt`, `users`. |
| `User` | Keep. Rename FK `clinicId` → `organizationId` and relation `clinic` → `organization`. Drop relations `appointments`, `authoredSoapNotes`, `auditLogs`. Keep `refreshTokens`, `passwordResetTokens`, lockout fields, `role`. |
| `UserRole` enum | Keep. **Optional de-brand:** `PRACTITIONER` → `MEMBER`, `SYSTEM_ADMIN` → `ADMIN` (see §7 open item O1). Default changes accordingly. |
| `RefreshToken` | Keep as-is. |
| `PasswordResetToken` | Keep as-is. |

**DELETE (clinic business domain):**

`Patient`, `Attachment`, `TreatmentType`, `Appointment`, `RecurrenceRule`,
`SoapNote`, `AuditLog` — and the enums `AppointmentStatus`, `AuditAction`.

> `AuditLog`/`AuditAction` exist only to log `ATTACHMENT_VIEW` /
> `ATTACHMENT_DOWNLOAD` (PHI access). With Attachments gone they are dead → delete.

**Migration:** because this is a greenfield boilerplate reset, regenerate a single
clean baseline migration rather than stacking a destructive drop on top of the
clinic history (see Phase 2). `seed.ts` is rewritten to seed one Organization +
one demo User only.

### 4.2 Backend (NestJS — `apps/api/src`)

**DELETE whole modules** (controller + service + module + `dto/` + matching
`test/e2e/**`):

- `patients/`
- `appointments/`
- `treatment-types/`
- `soap-notes/`
- `dashboard/`
- `common/storage/` (S3 presign — only consumer was attachments)
- `common/audit/` (PHI access audit — only consumer was attachment viewer)

**KEEP (core infra):** `auth/`, `mailer/`, `database/`, `health/`, `logger/`,
`config/`, `maintenance/` (generic refresh-token pruning cron),
`common/tenant/`, `common/filters/`, `common/guards/`, `test-utilities/`.

**EDIT:**

- `app.module.ts` — remove imports + `imports[]` entries for `PatientModule`,
  `TreatmentTypeModule`, `AppointmentModule`, `DashboardModule`, `SoapNoteModule`.
  Keep everything else (Throttler, Logger, Tenant, Auth, Health, Maintenance).
- `auth/auth.service.ts` — in `signup()` and `loginWithGoogle()`, replace the
  `tx.clinic.create({ … treatmentTypes: { create: […] } })` block with a plain
  `tx.organization.create({ name, timezone, locale })`. Drop the demo treatment
  seed. Rename `clinicId` → `organizationId` throughout (JWT payload, `getMe`,
  `buildAuthSuccess`).
- `auth/strategies/jwt.strategy.ts`, `auth/decorators/current-user.decorator.ts`
  — `clinicId` → `organizationId` in `JwtPayload` + validation.
- `common/tenant/*` — `TenantContext.clinicId` → `organizationId`,
  `tenant.interceptor.ts`, `tenant-prisma.ts` extension renamed accordingly.
- `test-utilities/*` — rewrite the seed/reset helpers to create Org + User only
  (currently they seed clinics/patients/etc. for Cypress).

### 4.3 Frontend (Next.js — `apps/web/src`)

**DELETE route groups** (`app/[locale]/(app)/…`):

- `patients/` (incl. `new/`, `[id]/`)
- `calendar/`
- `treatment-types/`

(Keep `dashboard/` route — repurposed; keep `__test-throw__/` generic error-boundary probe.)

**DELETE feature dirs** (`apps/web/src/features/…`):

- `patients/`, `calendar/`, `appointments/`, `treatment-types/`, `soap-notes/`

**SURGICAL — `features/dashboard/`:** this folder mixes generic primitives with
clinic widgets. Do **not** delete wholesale.

- **Keep / relocate** the generic atoms `atoms/Icon.tsx` (imported by
  `AppHeader`), `atoms/Avatar.tsx`, `atoms/Delta.tsx`, `atoms/StatusChip.tsx`.
  Recommended: move `Icon` (and `Avatar`) to `components/ui/` so they are not
  orphaned under a gutted feature (O2).
- **Delete** all clinic widgets + data hooks: `components/*Tile.tsx`,
  `ActionGroup`, `AgendaRow`, `Legend`, `QuickActionButton`, `RevenueTile`,
  `TreatmentMixTile`, `charts/*`, every `hooks/use*.ts`, `placeholderData.ts`,
  `widgetConfig.ts`, `skeletons/*`.
- **Rebuild** `DashboardPageClient.tsx` as a minimal generic welcome/dashboard
  placeholder (greeting + empty-state card). `app/.../dashboard/page.tsx` shell +
  `loading.tsx` updated to match.

**DELETE generic-looking but clinic-coupled components:**
`components/GlobalPatientSearch/`, `components/GlobalPatientSearchResults/`.

**KEEP:** `features/marketing/` (shell kept, copy neutralised via locales),
`features/auth/` (edit signup form field `clinicName` → `organizationName`),
`components/{AppHeader,UserMenu,Logo,LanguageSwitcher,Toast,QueryProvider,Avatar,NavigationProgress,RouteLoadingSpinner,FadeInOnScroll,ui}`.

**EDIT navigation:**

- `components/AppHeader/AppHeader.tsx` — reduce `APP_NAV_ITEMS` to
  `Dashboard` only (+ `Settings` if scaffolded, O3). Remove the
  `GlobalPatientSearch` import + render. Keep brand, bell (optional), language
  switcher, `UserMenu`. Re-point the `Icon` import if it is relocated.
- `components/AppHeader/MobileNavDrawer.tsx` — same nav reduction.

### 4.4 Shared (`packages/shared/src`) & Utils (`packages/utils/src`)

**Shared — DELETE schemas:** `schemas/appointment.ts`, `schemas/attachment.ts`,
`schemas/dashboard.ts`, `schemas/patient.ts`, `schemas/soap-note.ts`,
`schemas/treatment-type.ts`; prune `schemas/index.ts` re-exports. **Keep**
`schemas/api-error.ts`, `common/*`, `health/*`, `i18n/locales`.
**Edit** `auth/schemas.ts`: `clinicName` → `organizationName` (label/message);
`AuthSuccess.user.clinicId` → `organizationId`; keep `timezone`/`locale` as generic
org fields. Optionally relax the `role` enum to match O1.

**Utils — DELETE clinic-coupled dirs:** `appointment/`, `attachment/`,
`calendar/`, `dashboard/`, `soap/`, `treatment-type/`, `storage/` (S3 presign for
attachments). Prune `src/index.ts` barrel. **Keep** generic: `date/`, `money/`,
`avatar/`, `i18n/`, and `phone/` (reusable E.164 helper — keep even though its only
caller was Patients).

### 4.5 Branding & i18n (`apps/web/messages/{en,he}.json`)

- `dashboard.brand`: `"Clinic Manager"` / `"קליניקה"` → **`"SaaS Boilerplate"`**
  (both locales). This single key feeds `AppHeader`, `Logo`, mobile drawer.
- **Delete clinic namespaces** in both files: `patients`, `calendar`,
  `appointments`, `treatmentTypes`. Prune the clinic nav keys inside `dashboard`
  (`nav.calendar`, `nav.patients`, `nav.treatmentTypes`) and clinic widget copy.
- **Neutralise** `auth` strings (`"Sign in to your clinic account"` →
  `"Sign in to your account"`; `"Create your clinic"` → `"Create your account"`;
  `"Clinic name"` → `"Organization name"` / Hebrew equivalents) and `marketing`
  copy (generic SaaS hero/features). Keep keys; change values.
- **Global find/replace** across repo for `"Clinic Manager"` / `"ClinicManager"`
  → `"SaaS Boilerplate"`, and Hebrew `קליניקה` / `מרפאה` → neutral wording.
  Targets beyond locales: `README.md`, root `package.json`/app `package.json`
  descriptions, `apps/web` root `metadata.title`, any HTML `<title>`/manifest.

## 5. Cross-Cutting Renames (codemods)

| Codemod | Scope | Notes |
|---------|-------|-------|
| `@clinic/*` → `@repo/*` | 7 `package.json` `name` fields + ~129 import sites | Run as scripted replace; then `pnpm install` to relink the workspace. Update `tsconfig` path aliases / `jest`/`turbo` references if any hardcode the scope. |
| `clinicId` → `organizationId`, `clinic` → `organization` | ~52 files (api + shared + db) | Includes Prisma model, JWT payload, `TenantContext`, interceptor, tenant-Prisma extension, `AuthSuccess`, web `useCurrentUser` consumers. Do **after** the Prisma model rename so types line up. |

> Order matters: do the **deletions first** (less code to sweep), then the
> `clinicId→organizationId` rename, then the `@clinic→@repo` scope rename, then
> `pnpm install`, then the verification gates.

## 6. Target Architecture (end state)

```
Organization (tenant)
  └─ User (role, lockout)            ← Auth, multi-tenant via organizationId
       ├─ RefreshToken               ← rotation + grace window
       └─ PasswordResetToken         ← Resend-delivered reset
```

- **Backend:** Auth, Mailer, Health, Tenant context, Maintenance cron, Throttler,
  Logger, global exception filter — nothing else.
- **Frontend:** marketing shell + auth pages + a generic `/dashboard` placeholder,
  Heartwood UI intact, nav = Dashboard (+ Settings).
- **DB:** Organization, User, RefreshToken, PasswordResetToken.

## 7. Open Items for Reviewer (recommend, not blocking)

- **O1 — `UserRole` values.** Recommend renaming `PRACTITIONER→MEMBER`,
  `SYSTEM_ADMIN→ADMIN` for a neutral boilerplate. Touches the enum, JWT, and
  `AuthSuccess` schema. Skip if you'd rather keep auth enum byte-stable.
- **O2 — relocate generic dashboard atoms** (`Icon`, `Avatar`) to `components/ui/`
  vs. leaving them under `features/dashboard/atoms/`. Recommend relocate.
- **O3 — scaffold a generic `Settings` page** (account/profile) so the nav has the
  "Dashboard, Settings" pair you described, vs. shipping Dashboard-only. Recommend
  a thin placeholder Settings route.
- **O4 — Prisma migration strategy:** squash to a single clean baseline migration
  (recommended for a boilerplate) vs. add one destructive drop migration on top of
  the clinic history.

## 8. Verification Gates (Definition of Done — CLAUDE.md §7)

Run **in order**; all must be green before this is "done":

1. `pnpm turbo run typecheck` — zero TS errors (catches dangling
   `clinicId`/deleted-import references).
2. Tests: `pnpm --filter api test:e2e` (auth + health + tenant isolation survive;
   clinic specs deleted) and `pnpm --filter web test:e2e` (auth/marketing Cypress
   specs; clinic specs deleted). Delete tests for deleted features; keep & green
   the survivors.
3. `pnpm turbo run build` — **mandatory** final gate (only thing that catches
   Next.js server/client boundary + bundling breakage from the deletions).

Plus a manual smoke: `pnpm dev` → signup creates an Organization + User, login,
password-reset email via Resend, `/dashboard` renders the placeholder.

## 9. Risk Notes

- **Orphaned imports** are the main failure mode — deleting a feature whose atom
  (`Icon`) or util is still imported by kept code. Typecheck + build catch these;
  the surgical dashboard handling in §4.3 is the key mitigation.
- **Two renames in flight** (`clinicId`/`@clinic`) — do them sequentially with a
  typecheck between, not interleaved.
- **Tenant isolation regression** — keep the existing tenant-isolation E2E checks
  (renamed) so multi-tenancy is still proven after the `organizationId` rename.

---

*Tasks: see [tasks.md](./tasks.md). No code has been changed yet — this plan is
awaiting your review.*
