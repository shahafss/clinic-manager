# Quickstart: Clinic Management Platform

How to run the monorepo locally and verify the stack. M0 (Bootstrap) and M1 (Auth) are
already complete, so the commands below operate on a working repository.

## Prerequisites

- Node 24 LTS (see `.nvmrc`)
- pnpm (repo uses pnpm workspaces + Turborepo)
- Docker (for local PostgreSQL, Mailpit, and the E2E stack)

## First-time setup

```bash
# 1. Install all workspace dependencies
pnpm install

# 2. Start local infrastructure (PostgreSQL 16 + Mailpit)
docker compose up -d

# 3. Copy environment template and fill in values
cp .env.example .env   # apps/api and apps/web each load only their own subset

# 4. Apply database migrations
pnpm --filter @clinic/db prisma migrate dev

# 5. Seed a demo clinic + user + treatment types (local dev only)
pnpm --filter @clinic/db prisma db seed
```

## Run the dev servers

```bash
pnpm turbo run dev
```

This boots `apps/web` (Next.js), `apps/api` (NestJS), and connects to the dockerized
PostgreSQL. The marketing site and the API's Swagger UI (`/api/docs`) should both load.

## Everyday commands

| Task                      | Command                                                              |
| ------------------------- | -------------------------------------------------------------------- |
| Install dependencies      | `pnpm install`                                                       |
| Run dev servers           | `pnpm turbo run dev`                                                 |
| TypeScript typecheck      | `pnpm turbo run typecheck`                                           |
| Database migration        | `pnpm --filter @clinic/db prisma migrate dev`                        |
| Unit tests (utils/shared) | `pnpm turbo run test`                                                |
| API E2E tests             | `pnpm --filter api test:e2e`                                         |
| Frontend E2E tests        | `pnpm --filter web test:e2e`                                         |
| Full pre-merge gate       | `pnpm turbo run lint typecheck test test:e2e:api test:e2e:web build` |

## Verify a milestone

A milestone is **not done** until, per the constitution (Principle V) and `plan.md` §5.6:

- Every new utility has Jest unit tests; `packages/utils` coverage stays ≥ 80%.
- Every new API endpoint has a Supertest E2E spec proving the five required assertions:
  auth guard, tenant isolation, DTO validation, happy path, and domain edge cases.
  `apps/api` controllers/services coverage stays ≥ 75%.
- Every new or changed user flow has a passing Cypress spec.
- `pnpm turbo run test test:e2e:api test:e2e:web` is green locally and in CI.

## PRD acceptance flows (Cypress)

The four PRD primary user flows are the MVP acceptance contract, run against the dockerized
full stack with in-memory fake notification + invoice providers:

| #   | Flow                                   | Cypress spec                                              | Milestone |
| --- | -------------------------------------- | --------------------------------------------------------- | --------- |
| 1   | New Patient & Appointment              | `apps/web/cypress/e2e/new-patient-and-appointment.cy.ts`  | M5        |
| 2   | Daily Routine (treat + SOAP + receipt) | `apps/web/cypress/e2e/daily-routine.cy.ts`                | M8        |
| 3   | Existing Patient Appointment           | `apps/web/cypress/e2e/existing-patient-appointment.cy.ts` | M5        |
| 4   | Automated WhatsApp Confirmation        | `apps/web/cypress/e2e/whatsapp-confirm.cy.ts`             | M7        |

Cypress specs reset state between runs via the test-only `POST /test/reset-and-seed` route,
which is mounted only when `NODE_ENV=test`.

## Smoke check (manual)

URLs below assume the M6 routing flattening has landed (`(app)` route group,
top-level `/calendar`, `/patients`, `/treatment-types`; the dashboard home
remains at `/dashboard`). See [m6-design.md](./m6-design.md) §2.

1. Open the marketing homepage `/` — it renders without authentication and the
   global `SiteHeader` shows a "Sign in" action.
2. Sign up at `/signup` → a clinic and practitioner are created and you land
   on `/dashboard`. The header's avatar replaces the "Sign in" action.
3. Open `/calendar`; create a treatment type at `/treatment-types`; create an
   appointment from the calendar.
4. Click the patient name in the calendar's edit-mode appointment modal — you
   land on `/patients/[id]`.
5. From any authenticated page, type into the global patient search in the
   header; arrow-down + Enter navigates to the chosen `/patients/[id]`.
6. On the patient profile: see appointment history; add a SOAP note from an
   appointment row; upload a file attachment; reload and confirm everything
   persists.
7. **M6.1 secure viewer**: on the same patient profile, upload a PDF
   (`packages/db/prisma/test-fixtures/sample-medical.pdf` or any small PDF). In
   the AttachmentList row, click "View" — a modal opens with the PDF rendered
   inline in an `<iframe>`; the browser address bar still shows
   `/patients/[id]`, never a `blob:` or S3 URL. Close the modal (Escape or the
   × button); the iframe is removed from the DOM. Open a SQL shell and confirm
   exactly one new row in `AuditLog` with `action = 'ATTACHMENT_VIEW'`, the
   right `userId`, the right `resourceId`, and a `metadata` JSON snapshot.
8. Confirm `/api/docs` lists every endpoint, including `POST/GET/PATCH
/patients/:patientId/soap-notes`, `GET/PATCH /soap-notes/:id`, and
   `GET /patients/:id/attachments/:attachmentId/view-url`.

## Next step

The next milestone is M6.1 — Secure Medical Attachment Viewer. See `tasks.md`
Phase 7.1 (T157+) for the executable checklist, and
[`m6.1-design.md`](./m6.1-design.md) for the detailed design. Future roadmap
(M7–M10) tasks are generated by running `/speckit-tasks` again when each
milestone becomes active.
