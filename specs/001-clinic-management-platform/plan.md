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

**Delivery status** (as of 2026-05-24): M0, M1, M3, M4, M5, and M2 are COMPLETED.
**Current milestone**: M6 — SOAP Notes, Patient Profile & UX / Routing Refactor.
Detailed M6 design lives in [m6-design.md](./m6-design.md). The M6 scope expands
the original SOAP-only definition (see root `plan.md` §M6) to also cover three
structural UX / routing improvements agreed 2026-05-24: flattening the
`/dashboard/*` URL prefix into top-level routes under an `(app)` route group,
a global patient search in the authenticated `SiteHeader`, and a calendar-modal
patient-name link to the patient profile. Remaining roadmap after M6: M7–M10.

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
multi-user for later). MVP scope is 10 milestones (M0–M10); M0 and M1 are complete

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
│       │   ├── notifications/     # NotificationService + providers (M7)
│       │   ├── webhooks/          # Inbound webhook receivers (M7)
│       │   ├── invoices/          # InvoiceModule + providers (M8)
│       │   └── admin/             # AdminModule (M9)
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
