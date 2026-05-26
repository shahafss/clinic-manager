# Implementation Plan: Clinic Management Platform

**Branch**: `001-clinic-management-platform` | **Date**: 2026-05-18 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/001-clinic-management-platform/spec.md`

**Source plan**: The repository root `plan.md` is the authoritative milestone-driven
implementation plan. This document restructures it into the Spec Kit plan format and
references it for full architectural detail.

## Summary

ClinicManager is a multi-tenant SaaS web application for independent clinic practitioners.
It delivers a public marketing site, an interactive appointment calendar with recurrence and
drag-and-drop, a patient mini-CRM with SOAP notes and attachments, automated two-way WhatsApp
appointment reminders, and receipt generation through external Israeli accounting software.

The technical approach is a pnpm + Turborepo monorepo: a Next.js 14 App Router frontend
(`apps/web`) that talks only to a NestJS 10 backend (`apps/api`), which owns all business
logic and a PostgreSQL 16 database via Prisma 5. Multi-tenancy is row-level by `clinicId`,
enforced through a request-scoped `TenantContext` and a Prisma extension. External
integrations (WhatsApp transport, invoicing) sit behind adapter interfaces so concrete
providers are swappable per clinic. Pure logic lives in `packages/utils`; DTO contracts are
Zod schemas in `packages/shared` shared by both API validation and frontend forms.

**Delivery status** (as of 2026-05-25): M0, M1, M3, M4, M5, M2, M6, and M6.1 are
COMPLETED. **Current milestone**: M7 — i18n & RTL Infrastructure (this
addendum, 2026-05-25, late afternoon). Detailed M6 design lives in
[m6-design.md](./m6-design.md); M6.1 in [m6.1-design.md](./m6.1-design.md). The
M6 scope expanded the original SOAP-only definition (see root `plan.md` §M6)
to also cover three structural UX / routing improvements agreed 2026-05-24:
flattening the `/dashboard/*` URL prefix into top-level routes under an
`(app)` route group, a global patient search in the authenticated
`SiteHeader`, and a calendar-modal patient-name link to the patient profile.

**Roadmap renumbering (2026-05-25, midday)**: introducing the Clinic Dashboard
shifted the previously-planned notification / invoicing / admin / hardening
milestones each one slot — old M7 → **M8** (Notifications), old M8 → **M9**
(Invoicing), old M9 → **M10** (Admin), old M10 → **M11** (Hardening).

**Roadmap renumbering (2026-05-25, late afternoon — current change)**: before
building the Clinic Dashboard we are establishing the multi-language / RTL
infrastructure so subsequent dashboard work does not need a translation +
layout refactor later. The new **M7 — i18n & RTL Infrastructure** is inserted
before the dashboard and every later milestone shifts one more slot:

| Previous slot                 | New slot                           |
| ----------------------------- | ---------------------------------- |
| (new)                         | **M7** — i18n & RTL Infrastructure |
| M7 — Clinic Dashboard         | **M8** — Clinic Dashboard          |
| M8 — Notifications: Reminders | **M9** — Notifications: Reminders  |
| M9 — Invoicing Integration    | **M10** — Invoicing Integration    |
| M10 — System Admin Surface    | **M11** — System Admin Surface     |
| M11 — Hardening & Launch Prep | **M12** — Hardening & Launch Prep  |

Remaining roadmap after M6.1: **M7 (i18n/RTL) → M8 (Dashboard) → M9 → M10 → M11 → M12**.

## Technical Context

**Language/Version**: TypeScript (strict mode) on Node 20 LTS

**Primary Dependencies**:

- Frontend: Next.js 14+ (App Router), React 18, React Query, React Hook Form, FullCalendar
  (`@fullcalendar/react`, `timegrid`, `interaction`), `clsx`, CSS Modules
- Backend: NestJS 10 (Express adapter), `@nestjs/jwt`, `@nestjs/passport`, `@nestjs/schedule`,
  `@nestjs/swagger`, `@nestjs/throttler`, `nestjs-zod`, `helmet`, `nestjs-pino`
- Shared/pure: Zod (contracts), `date-fns-tz` (timezone math), `rrule` (recurrence)
- Integrations: Twilio SDK (WhatsApp transport, v1), external accounting (Morning, v1)

**Storage**: PostgreSQL 16 via Prisma 5; S3-compatible object storage for attachments
(MinIO in dev, Cloudflare R2 in prod)

**Testing**: Jest (unit, `packages/utils`/`packages/shared`); Jest + Supertest +
testcontainers (API E2E, `apps/api`); Cypress (web E2E user flows, `apps/web`)

**Target Platform**: Modern browsers, mobile-first responsive web. Production hosting:
web on Vercel, API on Fly.io, PostgreSQL on Neon, files on Cloudflare R2

**Project Type**: Web application — pnpm workspaces + Turborepo monorepo with a Next.js
frontend (`apps/web`), a NestJS backend (`apps/api`), and shared packages

**Performance Goals**: Lighthouse ≥ 90 (performance, accessibility, SEO) on the marketing
homepage; patient confirmation reflected on the calendar within 1 minute; ≥ 95% of reminders
delivered within the targeted hour ~24 h before the appointment

**Constraints**: CSS Modules only (no CSS-in-JS, no Tailwind, no inline styles); no `any`
type and minimal type casting; strict separation of concerns (pure logic in `packages/utils`,
never inline in components/controllers); row-level multi-tenant isolation by `clinicId`;
test coverage gates — `packages/utils` ≥ 80%, `apps/api` controllers/services ≥ 75%

**Scale/Scope**: Solo-practitioner clinics (one user per clinic in v1; schema models
multi-user for later). MVP scope is 13 milestones (M0–M6, M6.1, M7–M12; M7 i18n
inserted 2026-05-25, late afternoon — the previously-planned dashboard moved
to M8 and downstream milestones each shifted one slot); M0, M1, M2, M3, M4,
M5, M6, and M6.1 are complete

## Constitution Check

_GATE: Must pass before Phase 0 research. Re-check after Phase 1 design._

Constitution v1.0.0 — evaluated against this plan:

| Principle                                   | Status  | Notes                                                                                                                                                                                                                                                                                                 |
| ------------------------------------------- | ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| I. Direct, Complete Code Output             | ✅ PASS | Process principle; honored during implementation, no design impact                                                                                                                                                                                                                                    |
| II. Separation of Concerns (NON-NEGOTIABLE) | ✅ PASS | Pure logic isolated in `packages/utils` (date, phone, money, soap, appointment status); controllers thin; ESLint `no-restricted-syntax` + `boundaries` enforce it                                                                                                                                     |
| III. SOLID & Simplicity                     | ✅ PASS | One module per bounded context; adapter interfaces for integrations; row-level tenancy chosen over schema-per-tenant to avoid operational over-engineering                                                                                                                                            |
| IV. Type Safety (NON-NEGOTIABLE)            | ✅ PASS | `strict: true` + `noUncheckedIndexedAccess` + `exactOptionalPropertyTypes`; Zod schemas inferred to TS types; no `any`                                                                                                                                                                                |
| V. Test-Backed Delivery (NON-NEGOTIABLE)    | ✅ PASS | Three test layers defined; per-milestone Definition of Done requires unit + API E2E (5 assertions) + Cypress; coverage gates in CI                                                                                                                                                                    |
| VI. Multi-Tenant Isolation                  | ✅ PASS | Request-scoped `TenantContext` + Prisma extension auto-applies `clinicId`; controllers route-only, services hold logic; cross-tenant probe tests mandated                                                                                                                                             |
| VII. Component & Styling Discipline         | ✅ PASS | "SPA inside Next.js" (constitution v1.2.0): marketing pages are Server Components, the authenticated dashboard defaults to Client Components with React-Query-only data fetching; one component per file; co-located `*.module.css` + tests; CSS Modules exclusively, enforced via ESLint + Stylelint |
| Technology Stack & Project Structure        | ✅ PASS | Monorepo layout and stack match the mandated constraints exactly                                                                                                                                                                                                                                      |
| Development Workflow & Build Commands       | ✅ PASS | Turborepo scripts and per-milestone test/typecheck gates align                                                                                                                                                                                                                                        |

**Result**: No violations. Complexity Tracking is empty. Gate PASSED — cleared for Phase 0
and (re-checked post-design) for implementation.

## Project Structure

### Documentation (this feature)

```text
specs/001-clinic-management-platform/
├── plan.md              # This file (/speckit-plan command output)
├── spec.md              # Feature specification
├── research.md          # Phase 0 output — consolidated technical decisions
├── data-model.md        # Phase 1 output — entities, relationships, state transitions
├── quickstart.md        # Phase 1 output — local setup + verification walkthrough
├── contracts/           # Phase 1 output — API endpoint contracts per domain module
│   ├── README.md
│   ├── auth.md
│   ├── patients.md
│   ├── treatment-types.md
│   ├── appointments.md
│   ├── soap-notes.md
│   ├── dashboard.md     # M8 (was M7) — read-only aggregation endpoints
│   ├── i18n.md          # M7 — locale & dir routing contract (no HTTP endpoints)
│   ├── notifications.md
│   ├── invoices.md
│   └── admin.md
├── checklists/
│   └── requirements.md  # Spec quality checklist
└── tasks.md             # Phase 2 output (/speckit-tasks — NOT created by /speckit-plan)
```

### Source Code (repository root)

```text
ClinicManager/
├── apps/
│   ├── web/                       # Next.js 14 App Router frontend
│   │   ├── src/
│   │   │   ├── app/
│   │   │   │   ├── (marketing)/   # Public SSG/ISR pages: /, pricing, features, legal
│   │   │   │   └── (dashboard)/   # Authenticated practitioner shell
│   │   │   ├── features/          # Feature folders: calendar/, patients/, appointments/
│   │   │   ├── styles/            # tokens.css, globals.css
│   │   │   └── middleware.ts      # Redirects unauthenticated /dashboard/* access
│   │   └── cypress/e2e/           # Layer-3 user-flow specs
│   └── api/                       # NestJS 10 backend
│       ├── src/
│       │   ├── auth/              # AuthModule (DONE — M1)
│       │   ├── common/tenant/     # TenantContext + Prisma extension (DONE — M1)
│       │   ├── patients/          # PatientModule (M3)
│       │   ├── treatment-types/   # TreatmentTypeModule (M4)
│       │   ├── appointments/      # AppointmentModule (M5)
│       │   ├── soap-notes/        # SoapNoteModule (M6)
│       │   ├── dashboard/         # DashboardModule (M8 — aggregation/read-only; was M7)
│       │   ├── notifications/     # NotificationService + providers (M9; was M8)
│       │   ├── webhooks/          # Inbound webhook receivers (M9; was M8)
│       │   ├── invoices/          # InvoiceModule + providers (M10; was M9)
│       │   └── admin/             # AdminModule (M11; was M10)
│       │   # M7 (i18n/RTL) adds NO new backend module — frontend-only milestone
│       └── test/e2e/              # Layer-2 Supertest specs per module
├── packages/
│   ├── db/                        # Prisma schema, migrations, generated client, seed
│   ├── shared/                    # Zod schemas + inferred TS types (DTO contracts)
│   ├── utils/                     # Pure functions: date, phone, money, soap, appointment
│   ├── ui/                        # Shared React primitives styled via CSS Modules
│   └── config/                    # eslint-config, tsconfig.base.json, prettier, jest preset
├── .github/workflows/             # CI: lint, typecheck, test, api-e2e, web-e2e, build
├── turbo.json
├── pnpm-workspace.yaml
└── docker-compose.yml             # Postgres 16 + Mailpit for local dev
```

**Structure Decision**: Web application monorepo (pnpm workspaces + Turborepo). The frontend
(`apps/web`) never accesses the database directly — all data flows through the NestJS API
(`apps/api`), which is the single authoritative business-logic surface. Shared packages
(`db`, `shared`, `utils`, `ui`, `config`) are consumed by both apps. This structure is
already scaffolded and operational as of M0/M1; remaining milestones add domain modules and
feature folders into the existing tree.

## Complexity Tracking

> No constitution violations. This section is intentionally empty.

---

## Addendum: Milestone 6.1 — Secure Medical Attachment Viewer (PHI Compliance)

**Added**: 2026-05-25 (fast-follow to M6) · **Status**: design ready · implementation pending
**Detailed design**: [`m6.1-design.md`](./m6.1-design.md)
**Spec deltas**: FR-038 through FR-041 (new), SC-010 (new), three new edge cases, new
`Audit Log Entry` key entity. See [spec.md](./spec.md).

### Why M6.1

The M6 attachment flow delivers Upload → List → Download (the existing 300 s presigned GET
URL the browser hits via `window.location.href`). For richer files (PDF reports, dermatology
images) practitioners want to **preview without saving to disk**. Opening a presigned S3
URL in a new tab puts PHI in two durable places — the browser address bar / history AND
the disk cache — so a "View" feature cannot be a thin wrapper around the existing
`download-url` endpoint.

M6.1 adds a secure in-app viewer that:

1. Mints a presigned GET URL with a hard 60-second TTL (vs. the 300 s download URL).
2. Has the client `fetch` the bytes into a `Blob` (URL never visible in address bar /
   history, never appears on an `<a href>`) and render via `URL.createObjectURL` + an
   `<iframe>` inside a modal.
3. Revokes the object URL and clears the `Blob` reference on modal unmount.
4. Records every view in a new tenant-scoped `AuditLog` table **before** the URL is
   returned, so a 200 response always implies a logged access.

### Scope (single thin slice)

| Area              | Surface                                                      | New API?               |
| ----------------- | ------------------------------------------------------------ | ---------------------- |
| Pure helper       | `packages/utils/src/attachment/isInlineViewableMime.ts`      | n/a                    |
| Shared schema     | `packages/shared/src/schemas/attachment.ts` (view-url types) | n/a                    |
| Prisma model      | `AuditLog` + `AuditAction` enum (`packages/db/prisma`)       | n/a                    |
| Storage           | `StorageService.createViewUrl()` — 60 s, inline disposition  | n/a                    |
| API endpoint      | `GET /patients/:id/attachments/:attachmentId/view-url`       | Yes (one endpoint)     |
| Audit writer      | `AuditService.recordAttachmentView()`                        | Internal               |
| Frontend hook     | `useAttachmentViewUrl(patientId, attachmentId)`              | n/a                    |
| Frontend modal    | `AttachmentViewerModal` (per-component file + CSS Module)    | n/a                    |
| AttachmentList UI | New "View" button next to "Download"                         | n/a (extends existing) |

No routing or auth changes. M6.1 reuses the existing M3 attachment metadata API and the
M1 JWT + tenant context.

### Constitution Check (re-evaluation for M6.1)

Constitution v1.2.0 — re-evaluated against the M6.1 design:

| Principle                                   | Status  | M6.1-specific notes                                                                                                                                                                                                                             |
| ------------------------------------------- | ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| I. Direct, Complete Code Output             | ✅ PASS | Process principle.                                                                                                                                                                                                                              |
| II. Separation of Concerns (NON-NEGOTIABLE) | ✅ PASS | `isInlineViewableMime` lives in `packages/utils`; the AuditLog write is in `AuditService`, not in the patient controller; the modal's blob-lifecycle hook (`useObjectUrlForBlob`) extracts the `URL.createObjectURL`/`revokeObjectURL` glue.    |
| III. SOLID & Simplicity                     | ✅ PASS | One new module (`AuditModule`) with a single service, one new endpoint, one new modal. No new dependencies.                                                                                                                                     |
| IV. Type Safety (NON-NEGOTIABLE)            | ✅ PASS | DTOs inferred via `z.infer` from `attachmentViewUrlResponseSchema`; `AuditAction` is a Prisma enum reused as a typed string in the service; no `any`, no casts.                                                                                 |
| V. Test-Backed Delivery (NON-NEGOTIABLE)    | ✅ PASS | Jest unit on `isInlineViewableMime`; Supertest E2E `attachment-view.e2e-spec.ts` with five required assertions; Cypress `attachment-view.cy.ts` covering modal open, iframe render, close, and assertion that `URL.revokeObjectURL` was called. |
| VI. Multi-Tenant Isolation                  | ✅ PASS | The view-url endpoint reuses `TenantContext` and the Prisma extension (same path as M3 download-url); `AuditLog` is tenant-scoped by `clinicId` through the same extension; cross-clinic probe test mandated.                                   |
| VII. Component & Styling Discipline         | ✅ PASS | `AttachmentViewerModal` and `useObjectUrlForBlob` are one component / hook per file with co-located `*.module.css` and tests; client component; React Query owns server state; no inline styles, no CSS-in-JS, no new tab.                      |
| Technology Stack & Project Structure        | ✅ PASS | No new npm deps. AWS S3 presigner already in `packages/utils/storage` is reused with the new 60 s TTL. Native `<dialog>` element (same pattern as `AppointmentModal`) for the modal — no `react-modal`.                                         |
| Development Workflow & Build Commands       | ✅ PASS | The constitution v1.1.0 final `pnpm turbo run build` gate catches any client-bundle drift (the modal is a client component; nothing should pull `node:crypto` into the browser).                                                                |

**Result**: No violations. Complexity Tracking remains empty for M6.1.

### Roadmap insertion

M0 → M1 → M3 → M4 → M5 → M2 → **M6** → **M6.1** → **M7 (i18n/RTL, new — 2026-05-25 late afternoon)** → **M8 (Dashboard — was M7)** → **M9** (Notifications) → **M10** (Invoicing) → **M11** (Admin) → **M12** (Hardening).

M6.1 ships as its own milestone — not folded back into M6 — because M6 is already
implemented (branch `feat/m6-clinical-workflow`, commit `b16e851`) and the security review
that motivates M6.1 happened after that commit landed. Treating it as M6.1 keeps the
diff reviewable and makes the audit-log addition a self-contained PR.

---

## Addendum: Milestone 7 — Internationalization (i18n) & RTL Infrastructure

**Added**: 2026-05-25 (late afternoon, after the dashboard was scheduled as M7
earlier the same day) · **Status**: design ready · implementation pending

**Spec deltas**: no new functional requirements — i18n / RTL is an
infrastructure milestone that materializes a previously implicit assumption
(per the spec §Assumptions: "The target market is local independent clinics
(e.g., the Israeli market); default time zone, language, and accounting
integrations reflect that market"). It carries no new user-facing capability
beyond the language switcher; it is a structural foundation that prevents a
costly translation + layout refactor when the dashboard, notifications,
invoicing, and admin surfaces start landing in the next four milestones.

### Why M7 now (before M8 Dashboard)

The product's target market is Hebrew-speaking. Today every label in the app
is an English string literal, and every layout uses directional CSS
properties (`margin-left`, `padding-right`, `left:`, `text-align: left`)
embedded in CSS Modules. Continuing to build the dashboard, notifications,
invoicing, and admin surfaces against that base would mean a 2× growth in
string literals and directional CSS that all has to be retro-translated and
retro-mirrored later. Doing the infrastructure first — translation
dictionaries + CSS logical properties + the `dir` attribute wiring — means
every subsequent milestone adds translation keys as it builds, never
hardcoded strings.

M7 is the smallest possible slice that achieves that: install one
framework (`next-intl`), introduce one shared `Locale` constant, set the
`<html dir>` attribute dynamically, refactor the already-built surfaces
(Login, Patient List, Calendar, Patient Profile, plus the global chrome) into
translation keys, sweep the CSS Modules for logical properties, ship a
language switcher in the header, and lock the suite with E2E tests that prove
language switching changes both visible text AND the document `dir`.

### Scope (single thin slice)

| Area                 | Surface                                                                                                                                                                                                                                                                                                      | New API? |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------- |
| Pure helpers         | `packages/utils/src/i18n/i18n.ts` — `getDirForLocale`, `resolveLocaleFromHeader`, `isSupportedLocale`                                                                                                                                                                                                        | n/a      |
| Shared constants     | `packages/shared/src/i18n/locales.ts` — `SUPPORTED_LOCALES`, `DEFAULT_LOCALE`, `LocaleSchema`, `LOCALE_TO_DIR`, `LOCALE_LABELS`                                                                                                                                                                              | n/a      |
| New npm dep          | `next-intl` (`apps/web` only — App-Router-native, server+client aware)                                                                                                                                                                                                                                       | n/a      |
| Next.js config       | `apps/web/src/i18n/request.ts` (next-intl `getRequestConfig`) + `apps/web/src/i18n/routing.ts` (`defineRouting`) + `next.config.mjs` plugin wiring                                                                                                                                                           | n/a      |
| Middleware           | `apps/web/src/middleware.ts` — compose `createIntlMiddleware` with the existing auth guard                                                                                                                                                                                                                   | n/a      |
| App-router layout    | Move `(marketing)` / `(app)` under `app/[locale]/` and set `<html lang dir>` from the route param                                                                                                                                                                                                            | n/a      |
| Message dictionaries | `apps/web/messages/he.json` (DEFAULT — Hebrew, RTL) + `apps/web/messages/en.json` (English, LTR)                                                                                                                                                                                                             | n/a      |
| Typed messages       | `apps/web/src/global.d.ts` — `declare global { … type IntlMessages = typeof import('../messages/he.json') }`                                                                                                                                                                                                 | n/a      |
| Component refactor   | Replace English string literals with `useTranslations()` calls in: Login, Patient List, Calendar (+ AppointmentModal), Patient Profile (+ SoapNote/Attachment surfaces), global chrome (`SiteHeader`, `SiteFooter`, `UserMenu`, `GlobalPatientSearch`), and marketing (`Hero`, `FeatureGrid`, `FeatureCard`) | n/a      |
| CSS sweep            | Replace directional CSS in every `apps/web/src/**/*.module.css` with logical properties (see Substitution Map below)                                                                                                                                                                                         | n/a      |
| Language switcher    | `apps/web/src/components/LanguageSwitcher/` (accessible combobox-style menu) mounted in `SiteHeader`                                                                                                                                                                                                         | n/a      |

**Out of scope (M7)**: backend i18n (NestJS DTO/Zod messages stay English —
revisit when the System Admin surface in M11 needs localized server-side
content); RTL-specific calendar/FullCalendar configuration beyond setting its
`direction` option from the locale (M5's existing layout will be verified, not
re-architected); locale-specific currency / phone-number / address formats
beyond the `Intl.DateTimeFormat` / `Intl.NumberFormat` defaults that
`next-intl`'s `useFormatter` already applies; right-to-left text shaping for
PDF attachments rendered in the viewer (PDF content is rendered by the
browser's native viewer and is not under our control); a third locale beyond
`he` / `en` — adding Arabic / Russian later is a config-only change, but it is
not part of M7.

**No new DB tables. No new Prisma models. No new backend endpoints.** The
only new runtime dependency is `next-intl` (apps/web). The backend is
untouched.

### Locale & routing model

- **Locales**: `SUPPORTED_LOCALES = ['he', 'en'] as const`. `DEFAULT_LOCALE = 'he'`.
- **Direction**: `LOCALE_TO_DIR = { he: 'rtl', en: 'ltr' } as const`.
- **Route segment**: `app/[locale]/...` — every page (marketing AND
  authenticated) lives under the locale segment. The locale is the first path
  segment whenever it differs from the default; for the default locale (he)
  the prefix is omitted (`localePrefix: 'as-needed'`). So:
  - `/` → Hebrew marketing homepage
  - `/en` → English marketing homepage
  - `/dashboard` → Hebrew authenticated dashboard
  - `/en/dashboard` → English authenticated dashboard
  - `/login` → Hebrew login
  - `/en/login` → English login
- **Detection order**: explicit URL prefix → `NEXT_LOCALE` cookie (set by the
  language switcher) → `Accept-Language` request header → `DEFAULT_LOCALE`.
- **Middleware composition**: the existing auth middleware in
  `apps/web/src/middleware.ts` continues to redirect unauthenticated visits
  to `APP_ROUTE_SEGMENTS` paths to `/login?next=…`. The next-intl middleware
  runs FIRST to resolve / inject the locale prefix; the auth check then runs
  on the locale-stripped path and the `next=` query preserves the locale
  prefix on the round-trip so the user lands back on the locale they came
  from.
- **`HOME_PATH` / `LOGIN_PATH` / `GUEST_PATHS`** in `apps/web/src/lib/routes.ts`
  remain locale-agnostic — they describe path SHAPES (`/dashboard`,
  `/login`) and are passed through `next-intl`'s `getPathname()` or its
  locale-aware `Link` component to render the active-locale URL. Reading the
  constants directly to compare with `request.nextUrl.pathname` continues to
  work because the next-intl middleware exposes the locale-stripped pathname
  on the request.

### CSS logical-properties substitution map

The constitution forbids Tailwind, so the layout adapts via **CSS logical
properties inside the existing CSS Modules**. Every directional value used
today is replaced by its logical equivalent — same selectors, same files,
just different property names:

| Directional (current)        | Logical (replacement)                |
| ---------------------------- | ------------------------------------ |
| `margin-left: …`             | `margin-inline-start: …`             |
| `margin-right: …`            | `margin-inline-end: …`               |
| `padding-left: …`            | `padding-inline-start: …`            |
| `padding-right: …`           | `padding-inline-end: …`              |
| `border-left: …`             | `border-inline-start: …`             |
| `border-right: …`            | `border-inline-end: …`               |
| `border-top-left-radius: …`  | `border-start-start-radius: …`       |
| `border-top-right-radius: …` | `border-start-end-radius: …`         |
| `left: <n>`                  | `inset-inline-start: <n>`            |
| `right: <n>`                 | `inset-inline-end: <n>`              |
| `text-align: left`           | `text-align: start`                  |
| `text-align: right`          | `text-align: end`                    |
| `float: left` / `right`      | `float: inline-start` / `inline-end` |

Vertical / block-axis properties (`margin-top`, `padding-bottom`, `top`,
`bottom`) and intentionally-physical properties (e.g., a debug ruler explicitly
on the left) are unaffected. The audit task (T200) enumerates the
substitutions; any directional property a CSS Module insists on keeping
(documented exception only) must be commented `/* physical, intentional */`.

### Translation dictionary layout

```text
apps/web/messages/
├── he.json     # DEFAULT — Hebrew translations (authoritative key set)
└── en.json     # English mirror — every he.json key MUST exist here
```

Both files share a nested namespace shape rooted by feature surface:

```json
{
  "common": { "save": "...", "cancel": "...", "delete": "..." },
  "auth": {
    "login": { "title": "...", "email": "...", "password": "...", "submit": "..." },
    "signup": { "title": "...", "...": "..." }
  },
  "patients": {
    "list": { "title": "...", "search.placeholder": "...", "add": "..." },
    "form": { "firstName": "...", "lastName": "...", "phone": "...", "email": "..." },
    "profile": { "history.title": "...", "soap.title": "...", "attachments.title": "..." }
  },
  "calendar": { "title": "...", "weekView": "...", "dayView": "...", "today": "..." },
  "appointments": {
    "modal.create": "...",
    "modal.edit": "...",
    "status.scheduled": "...",
    "status.confirmed": "...",
    "status.cancelled": "...",
    "status.completed": "...",
    "status.noShow": "..."
  },
  "marketing": {
    "hero.headline": "...",
    "hero.subcopy": "...",
    "feature.scheduling.title": "...",
    "...": "..."
  },
  "header": {
    "signIn": "...",
    "menu.profile": "...",
    "menu.settings": "...",
    "menu.signOut": "..."
  },
  "languageSwitcher": { "label": "...", "he": "עברית", "en": "English" }
}
```

The `he.json` key set is authoritative — every refactor task adds keys to
`he.json` first and mirrors them in `en.json`. A CI check (verification task
T213) greps for any English literal still embedded in a refactored component.

### Typed translation keys (Principle IV — no `any`, no casts)

`next-intl` augments a global `IntlMessages` interface so `useTranslations()`
key arguments are type-checked at compile time. We declare it in
`apps/web/src/global.d.ts`:

```ts
type Messages = typeof import('../messages/he.json');
declare global {
  // eslint-disable-next-line @typescript-eslint/no-empty-interface
  interface IntlMessages extends Messages {}
}
export {};
```

A missing key (`t('patietns.list.title')` — note the typo) fails `pnpm turbo
run typecheck` rather than rendering at runtime as the literal key string.
This is what makes Constitution IV genuinely enforceable across the refactor
surface.

### Constitution Check (re-evaluation for M7)

Constitution v1.2.0 — re-evaluated against the M7 design:

| Principle                                   | Status  | M7-specific notes                                                                                                                                                                                                                                                                                                                                                                                                                          |
| ------------------------------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| I. Direct, Complete Code Output             | ✅ PASS | Process principle.                                                                                                                                                                                                                                                                                                                                                                                                                         |
| II. Separation of Concerns (NON-NEGOTIABLE) | ✅ PASS | All locale resolution + dir math lives in `packages/utils/src/i18n/`; the `Locale` enum + label/dir maps in `packages/shared/src/i18n/`. The next-intl middleware is composed in `middleware.ts` as a thin pipe — auth guard logic remains in the existing function. No `t('…')` lookups inside `packages/utils`.                                                                                                                          |
| III. SOLID & Simplicity                     | ✅ PASS | One framework (`next-intl`) — no parallel `react-intl` / `i18next` / hand-rolled loader. Two locales, one routing strategy (`localePrefix: 'as-needed'`), one cookie. The language switcher is a `<select>`-pattern menu — no popover library, no headless-ui dep.                                                                                                                                                                         |
| IV. Type Safety (NON-NEGOTIABLE)            | ✅ PASS | `Locale` is a Zod `z.enum(SUPPORTED_LOCALES)` whose inferred type is the only `Locale` import site-wide; `IntlMessages` augmentation makes `t('…')` keys checked at typecheck time; `getDirForLocale(locale): 'rtl' \| 'ltr'` is a typed literal union — no `string` returns; no `any`, no casts.                                                                                                                                          |
| V. Test-Backed Delivery (NON-NEGOTIABLE)    | ✅ PASS | Jest unit on `packages/utils/src/i18n/i18n.test.ts` (`getDirForLocale`, `resolveLocaleFromHeader`, `isSupportedLocale`); three new Cypress specs — `language-switch.cy.ts`, `rtl-layout.cy.ts`, `locale-persistence.cy.ts`. The constitution's "API E2E" layer is N/A — M7 adds no API endpoint.                                                                                                                                           |
| VI. Multi-Tenant Isolation                  | ✅ PASS | The locale cookie is a per-browser preference; it is not tenant data. No backend write, no tenant boundary crossed. The middleware composition preserves the existing auth check, including the `/login?next=…` redirect that already protects tenant-scoped routes.                                                                                                                                                                       |
| VII. Component & Styling Discipline         | ✅ PASS | The `(marketing)` route group remains Server Components; the `(app)` route group remains Client Components — both moved under `[locale]/` with no rendering-model change. **CSS Modules ONLY** — the layout adapts via CSS logical properties INSIDE the existing CSS Modules; NO Tailwind is introduced despite the user-brief mention. The `LanguageSwitcher` is one component / one file with co-located `LanguageSwitcher.module.css`. |
| Technology Stack & Project Structure        | ✅ PASS | One new npm dep (`next-intl`) in `apps/web` only — does not touch the API, Prisma, or shared packages' runtime deps. The constants module in `packages/shared/src/i18n/locales.ts` is pure TS / Zod, consistent with existing `packages/shared` conventions.                                                                                                                                                                               |
| Development Workflow & Build Commands       | ✅ PASS | `pnpm turbo run build` is the final gate — the next-intl Next.js plugin emits its message manifest at build time, and `[locale]` route-segment generation is checked by `next build`. The build gate is exactly where a missing message file or a typo in the route-segment config would surface.                                                                                                                                          |

**Result**: No violations. Complexity Tracking remains empty for M7.

### Test plan (summary)

- **Unit (`packages/utils`)** — `i18n.test.ts`:
  - `getDirForLocale('he')` → `'rtl'`; `getDirForLocale('en')` → `'ltr'`; an
    unrecognized locale falls back to the default's direction.
  - `isSupportedLocale('he' | 'en')` → `true`; any other input → `false`.
  - `resolveLocaleFromHeader('he, en;q=0.9')` → `'he'`;
    `resolveLocaleFromHeader('fr, en;q=0.9')` → `'en'`;
    `resolveLocaleFromHeader('')` → `'he'` (default).
- **Cypress** (`apps/web/cypress/e2e/`):
  - `language-switch.cy.ts` — visit `/`, assert `<html lang="he" dir="rtl">`
    and that visible chrome reads Hebrew (the SiteHeader's "Sign in" label is
    its he equivalent); click the language switcher, choose English; assert
    `<html lang="en" dir="ltr">`, the URL becomes `/en`, and the visible
    chrome reads English. Switch back; URL becomes `/`.
  - `rtl-layout.cy.ts` — in `dir="rtl"` assert: the `SiteHeader` logo lands on
    the visual right, the avatar on the visual left, the `GlobalPatientSearch`
    listbox opens beneath the input without horizontal overflow (no body
    scrollbar appears), the `AppointmentModal` close-button sits on the
    visual right (block-start corner that mirrors), and the
    `AttachmentViewerModal` × button mirrors. In `dir="ltr"` assert the
    inverse positions.
  - `locale-persistence.cy.ts` — switch to English on `/`, navigate to
    `/en/login` via header link, log in, land on `/en/dashboard`, reload —
    locale persists. Clear the cookie and reload — falls back to the
    `Accept-Language` then default chain.
- **Existing-spec updates** — every Cypress spec that asserted a hardcoded
  English label is updated to either (a) hold the locale to `he` via
  `cy.setCookie('NEXT_LOCALE', 'he')` and assert the Hebrew label, or (b)
  switch to `en` deliberately at the start of the spec and assert the English
  label. The conservative default is (a) for the existing M1/M2/M3/M5/M6/M6.1
  flows — `he` is the product's default and the tests should reflect the
  user-facing default.

### Dependencies & roadmap position

- **Depends on**: M0 (Next.js App Router scaffold), M1 (auth flow + middleware
  pattern), M2 (the global `SiteHeader` where the `LanguageSwitcher` mounts),
  M3 (patient list / profile surfaces), M5 (calendar + `AppointmentModal`),
  M6 (`SoapNoteList` / `SoapNoteForm` / `AttachmentList`), M6.1
  (`AttachmentViewerModal`) — all the surfaces being refactored already exist.
- **Blocks**: **M8 (Dashboard)** — every dashboard widget label is added as a
  translation key, never an English literal; M8's verification task (T242 —
  follow-up grep) will assert this. **M9 (Notifications)**, **M10 (Invoicing)**,
  **M11 (Admin)**, **M12 (Hardening)** all inherit the same rule via the
  Constitution Principle V test-backed-delivery loop — any new component
  shipping with English literals fails its `i18n-strings.cy.ts` lock.
- **Detailed dependency-ordered task list**: see [`tasks.md`](./tasks.md)
  Phase 7.2, starting at **T181**.

---

## Addendum: Milestone 8 — Clinic Dashboard (was M7 before the 2026-05-25 late-afternoon renumbering)

**Added**: 2026-05-25 (after M6.1; renumbered M7 → M8 later the same day when the
new i18n / RTL milestone was inserted in front of it) · **Status**: design ready ·
implementation pending
**Spec deltas**: no new functional requirements — the dashboard is a read-only
aggregation surface over data already mandated by FR-005 (tenant isolation),
FR-008/FR-009 (appointments), FR-017/FR-019 (patient directory + history), and
FR-020 (SOAP notes). It does, however, materialize the implied "primary
landing page after auth" surface that today exists only as a placeholder
(`apps/web/src/app/(app)/dashboard/page.tsx` renders `<h1>Dashboard</h1>`).

### Why M8

`/dashboard` is the post-login landing page (`HOME_PATH = '/dashboard'`, set in
M6 — see `apps/web/src/lib/routes.ts`), but it is the only authenticated route
that has no content. M8 turns it into the practitioner's clinical control
center: a glanceable summary of clinic health (counts), the day's agenda, the
shortcuts the practitioner reaches for most often, and a feed of the latest
clinical writes (new patients, new SOAP notes). It is the smallest possible
slice that makes the landing page useful — no new entities, no new writes,
no integrations, no cron.

**M7 dependency note**: M8 ships AFTER M7 (i18n / RTL). Every M8 widget label —
"Active Patients", "Today's Agenda", "Recent Activity", "No appointments
today.", the four Quick Action button labels — is added as a translation key
in `apps/web/messages/{he,en}.json` rather than as an English string literal.
This is the reason M7 ships first: doing the dashboard in English literals
and then retro-translating doubles the work and risks missed strings.

### Scope (single thin slice)

| Area             | Surface                                                                          | New API?              |
| ---------------- | -------------------------------------------------------------------------------- | --------------------- |
| Pure helper      | `packages/utils/src/dashboard/dateRanges.ts` (day/week/month-in-tz)              | n/a                   |
| Pure helper      | `packages/utils/src/dashboard/mergeActivityFeed.ts`                              | n/a                   |
| Shared schemas   | `packages/shared/src/schemas/dashboard.ts` (metrics, agenda, activity, params)   | n/a                   |
| API endpoint     | `GET /dashboard/metrics` (4 parallel `count()` calls)                            | Yes                   |
| API endpoint     | `GET /dashboard/agenda?date=YYYY-MM-DD` (one `findMany` with selective includes) | Yes                   |
| API endpoint     | `GET /dashboard/activity?limit=N` (two `findMany` merged by pure helper)         | Yes                   |
| Backend module   | `apps/api/src/dashboard/` — `DashboardModule`, controller, service               | n/a                   |
| Frontend hooks   | `useDashboardMetrics`, `useDashboardAgenda`, `useDashboardActivity`              | n/a                   |
| Frontend feature | `apps/web/src/features/dashboard/` — page client + 4 widgets + skeletons         | n/a                   |
| Dashboard page   | `apps/web/src/app/(app)/dashboard/page.tsx` upgraded to a thin shell             | n/a (rewrites the h1) |

**Out of scope (M7)**: writes (no "Add note" or "Quick book" mutations on
dashboard — Quick Actions are routing only), customization (no per-user widget
toggles), date pickers (agenda defaults to today; week / month metrics are
implicit on current week / current month), aggregated charts / trends (read
totals only — no time-series).

No new DB tables. No new Prisma models. No new npm dependencies (`date-fns-tz`
already shipped for M5; `@tanstack/react-query` already shipped for M3).

### Endpoint contracts (summary)

See [`contracts/dashboard.md`](./contracts/dashboard.md) for the full
endpoint contract. Headlines:

- **All three endpoints** require a valid access token (`JwtAuthGuard`),
  resolve `clinicId` from the request-scoped `TenantContext`, and let the
  Prisma extension auto-scope every read.
- **`/dashboard/metrics`**: returns `{ activePatients, appointmentsThisWeek,
appointmentsThisMonth, soapNotesThisMonth }`. Four `prisma.<model>.count()`
  calls fired via `Promise.all` — independent, indexed, no N+1. Active
  patients excludes soft-deleted rows (`deletedAt: null`); appointment counts
  exclude `CANCELLED` and `NO_SHOW` so they reflect actual workload; SOAP
  notes are counted by `createdAt` within the current calendar month.
- **`/dashboard/agenda`**: returns `{ date, items[] }` where each item is
  `{ id, startsAt, endsAt, status, patient: { id, firstName, lastName },
treatmentType: { name, color } }`. **One** `findMany` with selective
  `include` — Prisma resolves the patient + treatment-type lookups in a single
  SQL `LEFT JOIN`, so the per-row cost is constant. Items are ordered
  `startsAt ASC`; cancelled and no-show appointments are excluded; the
  optional `?date=` param is parsed in clinic timezone (defaults to today).
- **`/dashboard/activity`**: returns `{ items[] }` where each item is a
  discriminated union `{ type: 'patient_added' | 'soap_note_created',
id, occurredAt, patient: { id, firstName, lastName } }`. Two **parallel**
  `findMany` calls (top-`N` patients ordered by `createdAt DESC`, top-`N`
  SOAP notes ordered by `createdAt DESC` with patient selected), merged by
  the pure `mergeActivityFeed` helper in `packages/utils`. `limit` defaults
  to 10 and is capped at 25 (Zod `.max(25)`).

### Frontend layout (matching the marketing aesthetic)

The page is composed of four widgets in a responsive CSS grid (1-column on
mobile, 2-column on ≥ 1024px) using the existing pastel token palette from
`apps/web/src/styles/tokens.css` already established in M2:

```
┌──────────────────────────────────────────────────────────────┐
│  MetricsRow  (4 MetricCard children, full width)             │
├──────────────────────────┬───────────────────────────────────┤
│  QuickActionsPanel       │  AgendaWidget                     │
│  (4 link buttons)        │  (today's appointments)           │
│                          ├───────────────────────────────────┤
│                          │  ActivityFeed                     │
│                          │  (last 10 patient / SOAP writes)  │
└──────────────────────────┴───────────────────────────────────┘
```

Quick Actions are pure `<Link href>` navigations — no mutations, no modals
opened from this page:

| Label                | Path              | Note                                                |
| -------------------- | ----------------- | --------------------------------------------------- |
| New Patient          | `/patients/new`   | M3 already provides this route                      |
| Schedule Appointment | `/calendar?new=1` | M5's calendar opens `AppointmentModal` on this hint |
| View Calendar        | `/calendar`       | M5 page                                             |
| Patient List         | `/patients`       | M3 page                                             |

Each widget owns its own loading state via its own React Query call (the
constitution §VII "dashboard data fetching is React Query ONLY" rule): a
metrics fetch failure doesn't break the agenda widget, and vice versa. Per-
widget `*Skeleton` components render during `isPending`; per-widget error
states render an inline retry button on `isError`.

### Constitution Check (re-evaluation for M8)

Constitution v1.2.0 — re-evaluated against the M8 design:

| Principle                                   | Status  | M8-specific notes                                                                                                                                                                                                                              |
| ------------------------------------------- | ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| I. Direct, Complete Code Output             | ✅ PASS | Process principle.                                                                                                                                                                                                                             |
| II. Separation of Concerns (NON-NEGOTIABLE) | ✅ PASS | All date math lives in `packages/utils/src/dashboard/dateRanges.ts`; the activity merger lives in `packages/utils/src/dashboard/mergeActivityFeed.ts`. Service orchestrates Prisma + helpers; controller is routing + DTO binding only.        |
| III. SOLID & Simplicity                     | ✅ PASS | Three narrow service methods (`getMetrics`, `getAgenda`, `getActivity`) — no generic `aggregate(kind, options)` god-method. No new abstractions beyond the helpers above. No new providers / adapters. No combined endpoint.                   |
| IV. Type Safety (NON-NEGOTIABLE)            | ✅ PASS | All DTOs inferred via `z.infer` from `dashboard*ResponseSchema`; the activity item is a Zod discriminated union (no manual narrowing); `?date` and `?limit` parsed by `dashboardAgendaQuerySchema` / `dashboardActivityQuerySchema`; no `any`. |
| V. Test-Backed Delivery (NON-NEGOTIABLE)    | ✅ PASS | Jest unit on both pure helpers; Supertest `dashboard.e2e-spec.ts` with the five required assertions across all three endpoints; three Cypress specs: render, quick-action routing, tenant isolation.                                           |
| VI. Multi-Tenant Isolation                  | ✅ PASS | `DashboardService` uses `TenantContext`; every query goes through the existing tenant-scoped Prisma extension (already covers `Patient`, `Appointment`, `SoapNote`); cross-clinic probe mandatory.                                             |
| VII. Component & Styling Discipline         | ✅ PASS | `page.tsx` is a thin Server Component shell that exports `metadata` + renders `<DashboardPageClient />`; all widgets are client components, one component per file, co-located `*.module.css`; CSS Modules only; React Query for all reads.    |
| Technology Stack & Project Structure        | ✅ PASS | No new dependencies. New `DashboardModule` slots into the existing `apps/api/src/` layout; new `features/dashboard/` slots into the existing `apps/web/src/features/` layout.                                                                  |
| Development Workflow & Build Commands       | ✅ PASS | The constitution v1.1.0 final `pnpm turbo run build` gate applies — no server-side helpers leak into the client bundle (`packages/utils/src/dashboard/` is pure ESM, no `node:*` imports).                                                     |

**Result**: No violations. Complexity Tracking remains empty for M8.

### Test plan (summary)

- **Unit (`packages/utils`)**:
  - `dateRanges.test.ts` — week-boundary (Mon/Sun start), DST forward + back,
    end-of-month rollover, month with 28/29/30/31 days, clinic TZ matches
    `Asia/Jerusalem` (the project default).
  - `mergeActivityFeed.test.ts` — empty inputs, single source dominates,
    interleaving by `occurredAt`, exact-tie ordering deterministic,
    `limit` truncation, `limit > total` returns all.
- **API E2E (`apps/api/test/e2e/dashboard/dashboard.e2e-spec.ts`)** — proves
  the five required assertions × three endpoints, **plus** these dashboard-
  specific edges:
  - Empty clinic returns `0` / `[]` everywhere (no nulls, no errors).
  - Soft-deleted patients are not counted in `activePatients`.
  - `CANCELLED` and `NO_SHOW` appointments are excluded from
    `appointmentsThisWeek` / `appointmentsThisMonth` AND from `/agenda`.
  - `?date=YYYY-MM-DD` parsed in the clinic's local timezone — an appointment
    that crosses midnight local but is "tomorrow UTC" still lands on the
    correct local day.
  - Cross-tenant probe: clinic A seeded with 7 patients / 3 today-appts /
    2 SOAP notes; clinic B seeded with 99 patients / 99 today-appts / 99
    SOAP notes. Clinic A's responses MUST contain only clinic A's numbers
    and items; **no** clinic B id, name, or count appears anywhere in any
    of the three responses.
- **Cypress (`apps/web/cypress/e2e/`)**:
  - `dashboard.cy.ts` — log in → land on `/dashboard` → assert each widget
    renders (metric cards with numeric content; agenda items list or
    "No appointments today" empty state; activity feed list or empty state);
    assert each widget's skeleton was visible at some point during load
    (intercept the API with `cy.intercept` + a slight delay to make the
    skeleton observable).
  - `dashboard-quick-actions.cy.ts` — for each of the four buttons, click and
    `cy.location('pathname').should('eq', <expected>)` (and `search` for
    `?new=1` on Schedule Appointment).
  - `dashboard-tenant-isolation.cy.ts` — seed two clinics with distinct
    counts (e.g. clinic A: 3 patients; clinic B: 11 patients); log in as
    A → assert the Active Patients card reads `3`; log out + log in as B →
    assert the same card reads `11`; AND assert no clinic A patient name
    appears anywhere on the dashboard while logged in as B.

### Dependencies & roadmap position

- **Depends on**: M3 (Patient, soft-delete), M5 (Appointment, status enum,
  startsAt indexing), M6 (SoapNote model + tenant extension already covers
  it), M2 (pastel tokens / dashboard typography), M1 (`TenantContext`,
  `JwtAuthGuard`), **M7 (i18n / RTL infrastructure — every dashboard label,
  date, and number is rendered through `useTranslations` / `useFormatter` and
  every widget uses CSS logical properties so the grid mirrors correctly in
  `dir="rtl"`)**.
- **Blocks**: nothing. M9 (Notifications) and M10 (Invoicing) are independent
  of dashboard read-aggregation. M11 (Admin) may later reuse the same
  aggregation patterns at the platform level but does not depend on this
  module's code.
- **Detailed dependency-ordered task list**: see
  [`tasks.md`](./tasks.md) Phase 7.3, starting at **T214** (the previously-
  planned T181..T209 dashboard range shifted by +33 to make room for M7's
  T181..T213 i18n / RTL task block).
