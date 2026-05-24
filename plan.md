# Clinic Management SaaS — Implementation Plan

## Context

We are building a greenfield SaaS web application for independent clinic practitioners
(therapists, alternative medicine specialists). The product covers an interactive
appointment calendar, a mini-CRM for patients (including SOAP notes), automated
two-way WhatsApp reminders, and invoicing through external Israeli accounting APIs
(Morning / iCount).

The repository (`/Users/shahaf/Desktop/Projects/ClinicManager`) is currently empty
apart from `.git`, so every architectural decision below is fresh. The plan is
written for the stack the user mandated:

- **Frontend:** Next.js 14+ (App Router) + React 18 + **CSS Modules** (exclusive styling solution)
- **Backend:** NestJS 10 (Node.js, Express adapter)
- **Database:** PostgreSQL 16 + Prisma 5
- **Language:** TypeScript everywhere

The intended outcome of this plan: a deterministic, milestone-driven path from
empty repo to production-ready MVP, with an architecture that enforces strict
separation of concerns (the user's explicit non-negotiable rule).

---

## 1. High-Level Architecture

```
                ┌──────────────────────────────┐
                │  Visitor / Practitioner      │
                │  (Browser, mobile-first UX)  │
                └──────────────┬───────────────┘
                               │ HTTPS
                ┌──────────────▼───────────────┐
                │   Next.js (App Router)       │
                │   apps/web                   │
                │   • Marketing pages (SSG)    │
                │   • Auth (cookie session)    │
                │   • Dashboard (CSR + RSC)    │
                │   • Styling: CSS Modules     │
                │   • Server Actions = thin    │
                │     proxies to NestJS        │
                └──────────────┬───────────────┘
                               │ JSON over HTTPS
                               │ Bearer access token (in-memory)
                               │ Refresh token (httpOnly cookie)
                ┌──────────────▼───────────────┐
                │   NestJS API                 │
                │   apps/api                   │
                │   • Auth, RBAC, multi-tenant │
                │   • Domain modules           │
                │   • Schedule (cron)          │
                │   • Webhook receivers        │
                │   • Provider adapters        │
                └─┬────────────┬────────────┬──┘
                  │            │            │
        ┌─────────▼──┐  ┌──────▼────────────┐  ┌──▼─────────┐
        │ PostgreSQL │  │ NotificationSvc   │  │ Invoicing  │
        │ (Prisma)   │  │ ├─ Twilio (v1)    │  │ Morning    │
        │            │  │ ├─ WA Web/QR (vN) │  │ (v1)       │
        │            │  │ └─ SMS fallback   │  │ iCount(vN) │
        └────────────┘  └───────────────────┘  └────────────┘
```

**Key boundary decisions**

- **No SSR data fetching from the dashboard for protected routes.** The dashboard is
  a SPA-style App Router shell after auth; data flows through React Query against
  the NestJS API. Marketing pages remain SSG/ISR.
- **NestJS owns all business logic.** Next.js never talks to Prisma directly. This
  keeps a single authoritative API surface (mobile/native clients later, plus
  webhooks have one codepath for state transitions).
- **Multi-tenancy = row-level by `clinicId`.** Every domain table carries
  `clinicId`. A request-scoped `TenantContext` is injected into every Nest service
  and a Prisma extension auto-applies the `where: { clinicId }` filter and
  populates it on writes. We avoid schema-per-tenant — too much operational cost
  for solo practitioners.
- **External integrations are behind adapter interfaces** (`INotificationProvider`,
  `IInvoiceProvider`). Notification transport is intentionally generic — the
  v1 implementation is `TwilioWhatsAppProvider`, but the interface is shaped so
  a future per-clinic QR-based WhatsApp Web provider (each clinic's own number,
  e.g. via Baileys / whatsapp-web.js) can be added without touching call sites.
  Concrete classes are swappable per clinic; tests use in-memory fakes. Same
  pattern for invoicing (`MorningInvoiceProvider`, `ICountInvoiceProvider`).
- **Webhook idempotency.** All inbound webhooks persist to a `WebhookEvent` table
  before processing; reprocessing a duplicate `externalId` is a no-op.
- **All cron work runs inside NestJS** via `@nestjs/schedule`, executed by a
  single API instance flagged `WORKER_ENABLED=true` to avoid duplicate sends in
  multi-instance deployments. (Future: extract to BullMQ workers.)

---

## 2. Project Initialization & Scaffolding (Milestone 0)

**Monorepo:** pnpm workspaces + Turborepo.

- Faster than npm/yarn, first-class workspace protocol, Turbo gives us shared
  caching for `lint`, `typecheck`, `test`, `build`.

**Directory layout**

```
ClinicManager/
├── apps/
│   ├── web/                  Next.js 14 App Router
│   └── api/                  NestJS 10
├── packages/
│   ├── db/                   Prisma schema, generated client, migrations, seed
│   ├── shared/               Shared TS types + Zod schemas (DTO contracts)
│   ├── utils/                Pure functions: dates, formatters, money, phone, rrule
│   ├── ui/                   Shared React primitives (Button, Modal, Field…) styled via CSS Modules
│   └── config/               eslint-config, tsconfig.base.json, prettier, jest preset
├── .github/workflows/        CI: lint, typecheck, test, build, prisma migrate check
├── turbo.json
├── pnpm-workspace.yaml
├── package.json
├── .env.example
├── .nvmrc                    Node 20 LTS
└── docker-compose.yml        Postgres + Mailpit for local dev
```

**Day-1 setup checklist**

1. `git` is already initialized. Create `pnpm-workspace.yaml`, root `package.json`,
   `turbo.json`.
2. Add `packages/config` first (tsconfig + eslint + prettier + jest base) — every
   downstream package imports from here.
3. `pnpm create next-app apps/web --ts --app --no-tailwind --src-dir`. Strip the
   default global styles down to a minimal `globals.css` (CSS reset + design
   tokens as CSS custom properties — see §5.3). CSS Modules require zero
   additional setup in Next.js; do **not** install any CSS-in-JS library.
4. `nest new apps/api --package-manager pnpm --skip-git --strict`. Add
   `@nestjs/config`, `@nestjs/jwt`, `@nestjs/passport`, `@nestjs/schedule`,
   `@nestjs/swagger`, `class-validator`, `class-transformer`, `helmet`,
   `pino`/`nestjs-pino`.
5. `packages/db`: `pnpm add -D prisma && pnpm add @prisma/client`,
   `prisma init --datasource-provider postgresql`. The Prisma client is exported
   from `packages/db/src/index.ts` so both `apps/api` and any future workers share
   one generated client.
6. `docker-compose.yml` with Postgres 16 + Mailpit (for password-reset testing).
7. `.env.example` documenting every variable. `apps/api` and `apps/web` each load
   only their own subset (no leakage).
8. Husky + lint-staged: pre-commit runs `eslint --fix`, `prettier --write`,
   `tsc --noEmit` (incremental), and blocks commit on failure.
9. GitHub Actions: matrix on Node 20; jobs for `lint`, `typecheck`, `test`,
   `prisma:validate`, `build`. Required checks before merge to `main`.

**Branch strategy:** trunk-based with short-lived feature branches; PRs require
green CI + 1 review; squash-merge.

---

## 3. Milestone Breakdown

Each milestone is a shippable vertical slice. Estimates assume one full-time engineer.

### [x] M0 — Bootstrap (COMPLETED)

Scaffolding above, plus **install and wire the full testing stack** so every
later milestone can land its tests with zero setup friction:

- Jest configured at the repo root and per app (unit + e2e Jest configs).
- Supertest installed in `apps/api`; testcontainers helper that boots an
  ephemeral Postgres, runs migrations, returns a `PrismaClient`.
- Cypress installed in `apps/web` with TypeScript config; a working
  hello-world spec that boots the dockerized stack and asserts the marketing
  homepage renders.
- A test-only `POST /test/reset-and-seed` route, mounted only when
  `NODE_ENV=test`, that Cypress tasks call between specs.
- CI jobs: `unit`, `api-e2e`, `web-e2e` (last two on separate runners with
  Docker enabled).

**Definition of Done:** `pnpm dev` boots web + api + Postgres locally;
`pnpm test`, `pnpm test:e2e:api`, and `pnpm test:e2e:web` are green on a
hello-world endpoint round-trip + a homepage-loads Cypress spec; CI runs
all three jobs.

### [x] M1 — Auth, Tenancy, User & Clinic (COMPLETED)

- Prisma models: `Clinic`, `User`, `RefreshToken`.
- NestJS `AuthModule`: email + password (bcrypt, cost 12), JWT access (15 min) +
  rotating refresh token (30 days, hashed in DB), `JwtAuthGuard`,
  `RolesGuard`.
- Sign-up creates a `Clinic` row + the first `User` (role `PRACTITIONER`) atomically.
- `TenantContext` (request-scoped Nest provider) populated from JWT;
  Prisma extension auto-injects `clinicId`.
- Next.js: `/login`, `/signup`, `/forgot-password`. Refresh token in
  httpOnly+Secure+SameSite=Lax cookie set by NestJS, access token kept in memory
  (React Query). Middleware in `apps/web/middleware.ts` redirects unauth users
  hitting `/dashboard/*`.
- **Tests added in this milestone:**
  - _API E2E (Supertest):_ `auth.e2e-spec.ts` covering signup (happy + duplicate
    email + weak password + invalid email), login (happy + wrong password +
    locked account), refresh (rotation + reuse-detection revokes the family),
    logout, and `/me`. Guard probe: unauthenticated `GET /me` returns 401.
  - _Unit:_ password hashing wrapper, JWT signing/verification helpers in
    `packages/utils`.
  - _Cypress:_ `signup-login.cy.ts` — signup → email verification stub → login
    → lands on dashboard shell. This becomes the foundation other Cypress
    specs reuse via a `cy.loginAs(clinicId)` custom command.

### M2 — Public Marketing Site (≈1 week)

- App Router static pages: `/`, `/pricing`, `/features`, `/contact`, legal.
- Hero, feature grid, pricing table (3 tiers placeholder), CTA → `/signup`.
- SEO: per-route metadata, OG images, sitemap, robots.
- All copy lives in `packages/shared/src/marketing/copy.ts` (Hebrew + English
  ready, even if only English ships first).
- **Tests added in this milestone:**
  - _Cypress:_ `marketing.cy.ts` — homepage renders, pricing CTA navigates to
    `/signup`, sitemap and robots.txt return 200, OG metadata present.
  - _API E2E:_ not required (no new endpoints).

### M3 — Patient Mini-CRM (≈1.5 weeks)

- Models: `Patient`, `Attachment`.
- API: list (paginated, search by name/phone), get-by-id, create, update,
  soft-delete. Phone normalized to E.164 by `packages/utils/phone`.
- Web: `/dashboard/patients` (table + search), `/dashboard/patients/[id]`
  (profile shell — appointment history is empty until M5; SOAP comes in M6).
- File attachments: presigned PUT to S3-compatible storage (default: local
  MinIO in dev, Cloudflare R2 in prod). MIME + size guards in DTO.
- **Tests added in this milestone:**
  - _Unit:_ `packages/utils/phone/normalizeE164` exhaustive cases (IL local,
    IL international, malformed, empty).
  - _API E2E:_ `patients.e2e-spec.ts` — full CRUD with the five required
    assertions (auth, tenant isolation probe asserting clinic A can't read
    clinic B's patient, DTO validation on phone/email/required fields,
    happy path round-trip, soft-delete then re-fetch returns 404). Search
    endpoint covers pagination + case-insensitive name match + phone match.
    Attachment presign endpoint covers MIME allowlist + size cap.
  - _Cypress:_ `patients-crud.cy.ts` — create patient → search → open
    profile → edit → soft-delete.

### M4 — Treatment Types & Calendar Foundation (≈2 weeks)

- Model: `TreatmentType` (name, default duration in minutes, color hex,
  optional default price).
- API: full CRUD scoped to clinic; seed defaults on signup
  ("General consultation", "Cosmetic", "Pain relief").
- Calendar component (`apps/web/src/features/calendar/`): chosen library —
  **FullCalendar** (`@fullcalendar/react` + `@fullcalendar/timegrid` +
  `@fullcalendar/interaction`). Reasons: drag-and-drop and resize out of the
  box, mature recurrence support, Apache-2 license.
- Weekly + daily views, color-coded events, status badges. No write actions yet —
  surface mocked data to verify rendering and timezone correctness end-to-end.
- **Tests added in this milestone:**
  - _Unit:_ `packages/utils/date/timezone` and `range` — DST boundaries,
    week-start in `Asia/Jerusalem`, UTC↔clinic-time round-trips.
  - _API E2E:_ `treatment-types.e2e-spec.ts` — CRUD with the five required
    assertions; duplicate name within clinic returns 409; deactivation
    leaves historical appointments intact.
  - _Cypress:_ `calendar-renders.cy.ts` — seed a clinic with mock
    appointments via the test API, load `/dashboard`, assert weekly view
    renders the right number of blocks with the right colors.

### M5 — Appointment CRUD + Recurrence + Status (≈2 weeks)

- Models: `Appointment`, `RecurrenceRule`.
- "New appointment" modal flow per PRD: nested "Create New Patient" modal,
  patient autocomplete, treatment-type selection auto-fills duration + color,
  editable start time. All time math via `packages/utils/date/` (date-fns-tz).
- Recurring appointments stored as a single `RecurrenceRule` (RFC-5545 RRULE)
  - materialized concrete `Appointment` rows for the next 12 weeks (cron extends
    the window nightly). This keeps queries simple and lets each instance be
    rescheduled or cancelled individually.
- Drag-and-drop reschedule / resize → `PATCH /appointments/:id` with optimistic
  update via React Query.
- Status state machine: `SCHEDULED → CONFIRMED → COMPLETED`,
  with `CANCELLED` and `NO_SHOW` as terminal alternatives. Transitions enforced
  in a pure `appointmentStatus.ts` reducer in `packages/utils`.
- Quick-view modal on event click → "Go to Patient Profile" link.
- **Tests added in this milestone:**
  - _Unit:_ the status-transition reducer (every legal + illegal edge),
    recurrence expansion (`expandRRule` against fixtures), conflict-detection
    helper (overlap math).
  - _API E2E:_ `appointments.e2e-spec.ts` — five required assertions; explicit
    cases for double-booking rejection, recurrence creation (returns the
    rule + first N materialized rows), rescheduling a single occurrence vs
    the whole series, illegal status transitions return 409.
  - _Cypress — PRD Flow #1:_ `new-patient-and-appointment.cy.ts` — full PRD
    flow: click "New Appointment" → open nested "Create New Patient" →
    fill details → save → patient auto-selected → choose treatment type →
    save → assert calendar block appears with correct color and time.
  - _Cypress — PRD Flow #3:_ `existing-patient-appointment.cy.ts` — autocomplete
    selects existing patient, treatment type auto-fills duration which is
    editable, save renders block.

### M6 — SOAP Notes, Patient Profile & UX / Routing Refactor (≈1.5 weeks)

**Scope expanded 2026-05-24** beyond the original SOAP-only definition to absorb
three structural UX / routing improvements that share the same surface (the
authenticated shell + the patient profile). Full architectural detail lives in
`specs/001-clinic-management-platform/m6-design.md`.

**Four work areas:**

1. **Routing flattening (Route Groups).** Rename `apps/web/src/app/(dashboard)` →
   `apps/web/src/app/(app)` and delete the inner literal `dashboard/` segment so
   URLs become shallow: `/calendar`, `/patients`, `/patients/[id]`,
   `/patients/new`, `/treatment-types`. The `/dashboard` URL is preserved as the
   landing/home so post-login redirects keep working. A new
   `apps/web/src/lib/routes.ts` holds the canonical list of protected segments,
   consumed by `middleware.ts` (matcher + protection logic) and by any nav
   link-builder. Every internal `<Link>` / `router.push` referencing
   `/dashboard/…` is rewritten in the same change, and every Cypress spec that
   visits those URLs is updated in lockstep so the suite stays green.
2. **Global patient search.** A WAI-ARIA combobox inside `SiteHeader`, visible
   only when `useCurrentUser` resolves a user; debounces typing (250 ms) and
   calls the existing M3 `GET /patients?q=…&pageSize=8`; arrow-key / Enter /
   Escape navigation; clicking a result lands on `/patients/[id]`. New
   components: `GlobalPatientSearch` and `GlobalPatientSearchResults` in
   `apps/web/src/components/`. A small `useDebouncedValue` hook lives in
   `apps/web/src/lib/`. **No backend changes** — reuses M3 endpoint as-is.
3. **Calendar modal patient link.** In `AppointmentModal` (edit mode), render
   the patient name as a Next.js `<Link href={\`/patients/\${patientId}\`}>` so
   the practitioner can jump from a calendar block to the patient profile in
   one click. Frontend-only.
4. **Core clinical workflow on the patient profile:**
   - **`SoapNote` model** — one optional per `Appointment`, many per `Patient`;
     versioned via `updatedAt` (no edit history in MVP — flagged for M10).
     `SoapNoteModule` in NestJS: `GET/POST /patients/:patientId/soap-notes`,
     `GET/PATCH /soap-notes/:id` (per `contracts/soap-notes.md`).
   - **Patient profile enrichment** — `PatientAppointmentHistory` read-only
     list reusing the M5 `GET /appointments?patientId=:id` endpoint;
     `SoapNoteForm`/`SoapNoteList`/`SoapNoteItem` components attached to
     individual appointment rows.
   - **Attachments UI** — finish wiring the M3 `AttachmentUploader` onto the
     profile and add an `AttachmentList` component. The M3 presign + list
     endpoints are reused without change.

- **Tests added in this milestone:**
  - _Unit:_ `validateSoap` in `packages/utils/src/soap/` (rejects empty SOAP
    sections, trims, max length, aggregates field errors).
  - _API E2E:_ `soap-notes.e2e-spec.ts` — five required assertions plus:
    a SOAP note attached to an appointment from another clinic is rejected
    (`409`/`404`); one SOAP per appointment enforced (`409` on a second);
    updating preserves `createdAt`; empty/over-length sections rejected (`400`).
  - _Cypress:_ `soap-note-form.cy.ts` (open form from appointment-history row,
    fill, save, reload, assert visible); `global-patient-search.cy.ts` (type,
    arrow-down, Enter → `/patients/[id]`; Escape closes); `routing-flattening.cy.ts`
    (every new top-level route loads when authed; unauthenticated visits
    redirect to `/login?next=…`); extension to `appointment-lifecycle.cy.ts`
    asserting the modal patient-name link navigates correctly. **Every existing
    spec that visited `/dashboard/…` is rewritten to the flat URLs in the same
    change.** PRD Flow #2 (Daily Routine: treat + SOAP + receipt) remains an
    M8 spec, not an M6 one.

**Definition of Done**: typecheck + unit + api-e2e + web-e2e + `pnpm turbo run
build` all green; `packages/utils` coverage ≥ 80%; `apps/api` controllers /
services coverage ≥ 75%.

### M7 — Notifications: Reminders (Outbound + Inbound Webhook) (≈1.5 weeks)

**Architectural intent.** The user's strategic plan is to start on Twilio for
speed, then migrate to a self-hosted, QR-paired WhatsApp Web solution so each
clinic uses its own dedicated phone number. The MVP must NOT bake Twilio into
business code — it must hide every transport behind a generic interface.

**Generic abstraction (lives in `apps/api/src/notifications/`):**

```ts
// One transport-agnostic message shape, used by all callers.
export interface OutboundMessage {
  channel: 'WHATSAPP' | 'SMS'; // future: 'EMAIL'
  to: { e164: string };
  template: { id: string; variables: Record<string, string> };
  correlationId: string; // == appointmentId for reminder traceability
}

export interface IncomingMessage {
  channel: 'WHATSAPP' | 'SMS';
  from: { e164: string };
  body: string;
  providerMessageId: string;
  receivedAt: Date;
}

export interface INotificationProvider {
  readonly key: 'TWILIO_WA' | 'WA_WEB_QR' | 'TWILIO_SMS';
  send(msg: OutboundMessage): Promise<{ providerMessageId: string }>;
  // Providers emit normalized IncomingMessage events to NotificationService;
  // the service does the matching + status transitions, not the provider.
}

export interface NotificationService {
  send(clinicId: string, msg: OutboundMessage): Promise<void>;
  handleIncoming(clinicId: string, msg: IncomingMessage): Promise<void>;
}
```

- `NotificationService` resolves the active `INotificationProvider` **per
  clinic** from `ClinicNotificationConfig` (see schema). v1 row points at
  `TWILIO_WA`; v2 a clinic can flip to `WA_WEB_QR` and pair a device via QR.
- Pattern matching, reminder lookup, and appointment status transitions live
  in `NotificationService` — providers are dumb pipes. This is what makes the
  swap to QR/WhatsApp Web a config change, not a code change.

**v1 concrete provider:** `TwilioWhatsAppProvider`

- Twilio Messaging API, WhatsApp channel, pre-approved template.
- Twilio sandbox in dev; production number per environment.

**Reminder cron**

- `0 9 * * *` per clinic-local time: fetch appointments starting in 24–25 h
  with `reminderState = PENDING`, build a normalized `OutboundMessage`, hand
  to `NotificationService.send(clinicId, msg)`, set `SENT` +
  `reminderSentAt` on success, `FAILED` on retryable error (max 3 attempts).

**Inbound webhook** `POST /webhooks/notifications/twilio`

1. Verify Twilio signature (`X-Twilio-Signature` HMAC-SHA1 over URL + form
   params).
2. Persist `WebhookEvent` (idempotent on `providerMessageId`).
3. Translate Twilio payload → `IncomingMessage`.
4. Call `NotificationService.handleIncoming(clinicId, msg)` which:
   - Matches `from.e164` → most recent `SENT` reminder for that patient
     within ±48 h (correlation by `correlationId` when present).
   - Confirm-pattern match (`1`, `כן`, `confirm`, `yes`, `אישור`) →
     transition appointment to `CONFIRMED`.
5. Practitioner sees the calendar block flip to green on next refetch.

**Future (post-MVP, no work in M7):** add `WhatsAppWebQrProvider` —

- Per-clinic session storage (auth state) in DB or object storage.
- Pairing UI in `/dashboard/settings/notifications` showing the QR code.
- Same `INotificationProvider` interface; webhooks become an internal
  event stream from the long-lived session worker. **No call site in
  reminder/cron code changes.**

**Tests added in this milestone:**

- _Unit:_ confirm-pattern matcher (Hebrew + English + edge whitespace), the
  pure "find matching appointment for incoming message" function, signature
  verifier (`verifyTwilioSignature`).
- _API E2E:_ `notifications.e2e-spec.ts` and `webhooks-twilio.e2e-spec.ts`:
  - **Outbound reminder:** seed an appointment 24h out → trigger the cron
    job (exposed as a test-only endpoint) → assert the in-memory
    `FakeNotificationProvider` received exactly one normalized
    `OutboundMessage` with the correct correlationId → assert appointment's
    `reminderState` flipped to `SENT`.
  - **Inbound webhook idempotency:** same `providerMessageId` posted twice
    causes a single status transition; second call returns 200 but is a no-op
    against the appointment.
  - **Signature failure:** missing/invalid `X-Twilio-Signature` returns 403
    and persists nothing.
  - **Confirm path:** posting a "1" reply transitions the matched appointment
    to `CONFIRMED`; unrecognized text leaves status unchanged but persists
    the event for audit.
- _Cypress — PRD Flow #4:_ `whatsapp-confirm.cy.ts` — seed an appointment
  with `reminderState=SENT`, post a captured Twilio webhook payload to
  the API via a Cypress task, reload `/dashboard`, assert the appointment
  block flipped to the confirmed (green) color class.

### M8 — Invoicing Integration (≈1.5 weeks)

- Model: `Invoice`, `InvoiceConfig` (provider + encrypted API key).
- `IInvoiceProvider` adapter with `MorningInvoiceProvider` first
  (Israeli market priority). iCount adapter scaffolded but feature-flagged.
- "Generate Receipt" button on appointment quick-view + patient profile →
  `POST /appointments/:id/invoice`. Server pulls amount from `TreatmentType.priceCents`
  (override allowed in request body), calls provider, persists `Invoice`,
  returns hosted URL → success toast + opens receipt in new tab.
- API keys encrypted at rest with AES-256-GCM, key from
  `INVOICE_KMS_KEY` env var (stub for real KMS in production).
- **Tests added in this milestone:**
  - _Unit:_ AES-256-GCM encrypt/decrypt round-trip, `formatILS` money
    formatter, provider response normalization helpers.
  - _API E2E:_ `invoices.e2e-spec.ts` — five required assertions; uses a
    `FakeMorningInvoiceProvider` to assert request shape (line items,
    amount, currency, customer details) and to inject failure modes
    (timeout → returns 502; provider 4xx → returns 422 with mapped error
    code; success → persists `Invoice` with `externalId`, `externalUrl`).
    Tenant probe ensures clinic A cannot generate an invoice for clinic B's
    appointment.
  - _Cypress — PRD Flow #2 (daily routine):_ `daily-routine.cy.ts` —
    login → calendar → click appointment block → quick-view modal →
    "Go to Patient Profile" → "Add SOAP Note" → fill SOAP → save →
    "Generate Receipt" → success toast → assert receipt URL opens (via
    intercepted window.open).

### M9 — System Admin Surface (≈1 week)

- Role `SYSTEM_ADMIN` already in schema from M1.
- Internal-only `/admin` route in `apps/web` (server-side role check + IP
  allowlist in middleware).
- Read-only views: clinics list, MAU, recent webhook errors, failed reminder
  jobs. No billing in MVP — Stripe defers to M10+.
- **Tests added in this milestone:**
  - _API E2E:_ `admin.e2e-spec.ts` — five required assertions with extra
    emphasis on the role guard: `PRACTITIONER`-role tokens hitting any
    `/admin/*` route return 403; `SYSTEM_ADMIN` tokens succeed; IP allowlist
    blocks non-allowlisted IPs even with a valid admin token.
  - _Cypress:_ `admin-surface.cy.ts` — login as system admin → view clinics
    list → click into one → view error counters.

### M10 — Hardening & Launch Prep (≈1 week)

- Observability: structured logs (pino), Sentry on both apps, `/healthz` +
  `/readyz` on the API, basic request tracing.
- **Final coverage gates enforced in CI:** ≥ 80% on `packages/utils`,
  ≥ 75% on `apps/api/src/**/*.{controller,service}.ts`, **all four PRD
  Cypress specs green** (see §7).
- Rate limiting (`@nestjs/throttler`) on auth + webhook routes — add
  Supertest cases asserting 429 after threshold.
- Backup strategy doc, runbook for WhatsApp outage, runbook for invoice provider outage.
- Production deploy: API on Fly.io (Postgres on Neon), Web on Vercel,
  R2 for storage. CDN-cache marketing routes only.

---

## 4. Initial Prisma Schema (Draft)

Lives in `packages/db/prisma/schema.prisma`. Pruned to the entities the
milestones actually create; safe to extend later.

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

// ───────── Tenancy ─────────

model Clinic {
  id                 String                    @id @default(cuid())
  name               String
  timezone           String                    @default("Asia/Jerusalem")
  locale             String                    @default("he-IL")
  createdAt          DateTime                  @default(now())
  users              User[]
  patients           Patient[]
  appointments       Appointment[]
  treatmentTypes     TreatmentType[]
  invoiceConfig      InvoiceConfig?
  notificationConfig ClinicNotificationConfig?
}

model User {
  id            String         @id @default(cuid())
  email         String         @unique
  passwordHash  String
  fullName      String
  role          UserRole       @default(PRACTITIONER)
  clinicId      String
  clinic        Clinic         @relation(fields: [clinicId], references: [id])
  appointments  Appointment[]
  refreshTokens RefreshToken[]
  createdAt     DateTime       @default(now())
  updatedAt     DateTime       @updatedAt

  @@index([clinicId])
}

enum UserRole {
  PRACTITIONER
  SYSTEM_ADMIN
}

model RefreshToken {
  id        String    @id @default(cuid())
  userId    String
  user      User      @relation(fields: [userId], references: [id])
  tokenHash String    @unique
  expiresAt DateTime
  revokedAt DateTime?
}

// ───────── CRM ─────────

model Patient {
  id            String        @id @default(cuid())
  clinicId      String
  clinic        Clinic        @relation(fields: [clinicId], references: [id])
  fullName      String
  phoneE164     String
  email         String?
  mainComplaint String?
  notes         String?
  deletedAt     DateTime?
  appointments  Appointment[]
  soapNotes     SoapNote[]
  attachments   Attachment[]
  createdAt     DateTime      @default(now())
  updatedAt     DateTime      @updatedAt

  @@index([clinicId, fullName])
  @@index([clinicId, phoneE164])
}

model Attachment {
  id         String   @id @default(cuid())
  patientId  String
  patient    Patient  @relation(fields: [patientId], references: [id])
  fileName   String
  storageKey String
  mimeType   String
  sizeBytes  Int
  uploadedAt DateTime @default(now())
}

// ───────── Calendar ─────────

model TreatmentType {
  id                 String        @id @default(cuid())
  clinicId           String
  clinic             Clinic        @relation(fields: [clinicId], references: [id])
  name               String
  defaultDurationMin Int
  colorHex           String
  defaultPriceCents  Int?
  isActive           Boolean       @default(true)
  appointments       Appointment[]

  @@index([clinicId])
}

model Appointment {
  id               String            @id @default(cuid())
  clinicId         String
  clinic           Clinic            @relation(fields: [clinicId], references: [id])
  practitionerId   String
  practitioner     User              @relation(fields: [practitionerId], references: [id])
  patientId        String
  patient          Patient           @relation(fields: [patientId], references: [id])
  treatmentTypeId  String
  treatmentType    TreatmentType     @relation(fields: [treatmentTypeId], references: [id])
  startsAt         DateTime
  endsAt           DateTime
  status           AppointmentStatus @default(SCHEDULED)
  notes            String?
  recurrenceRuleId String?
  recurrenceRule   RecurrenceRule?   @relation(fields: [recurrenceRuleId], references: [id])
  reminderState    ReminderState     @default(PENDING)
  reminderSentAt   DateTime?
  invoice          Invoice?
  soapNote         SoapNote?
  createdAt        DateTime          @default(now())
  updatedAt        DateTime          @updatedAt

  @@index([clinicId, startsAt])
  @@index([practitionerId, startsAt])
  @@index([patientId, startsAt])
}

enum AppointmentStatus {
  SCHEDULED
  CONFIRMED
  COMPLETED
  CANCELLED
  NO_SHOW
}

enum ReminderState {
  PENDING
  SENT
  CONFIRMED
  FAILED
  SKIPPED
}

model RecurrenceRule {
  id           String        @id @default(cuid())
  rrule        String        // RFC-5545 RRULE string
  startsAt     DateTime
  endsAt       DateTime?
  appointments Appointment[]
}

// ───────── Notes ─────────

model SoapNote {
  id            String       @id @default(cuid())
  patientId     String
  patient       Patient      @relation(fields: [patientId], references: [id])
  appointmentId String?      @unique
  appointment   Appointment? @relation(fields: [appointmentId], references: [id])
  authorId      String
  subjective    String
  objective     String
  assessment    String
  plan          String
  createdAt     DateTime     @default(now())
  updatedAt     DateTime     @updatedAt

  @@index([patientId, createdAt])
}

// ───────── Invoicing ─────────

model InvoiceConfig {
  id              String  @id @default(cuid())
  clinicId        String  @unique
  clinic          Clinic  @relation(fields: [clinicId], references: [id])
  provider        String  // "MORNING" | "ICOUNT"
  apiKeyEncrypted String
  defaultDocType  String?
}

model Invoice {
  id               String      @id @default(cuid())
  appointmentId    String      @unique
  appointment      Appointment @relation(fields: [appointmentId], references: [id])
  externalProvider String
  externalId       String
  externalUrl      String?
  amountCents      Int
  currency         String      @default("ILS")
  status           String
  issuedAt         DateTime    @default(now())
}

// ───────── Notifications ─────────

model ClinicNotificationConfig {
  id              String  @id @default(cuid())
  clinicId        String  @unique
  clinic          Clinic  @relation(fields: [clinicId], references: [id])
  providerKey     String  // "TWILIO_WA" | "WA_WEB_QR" | "TWILIO_SMS"
  // Provider-specific blob (Twilio: account SID/auth/from number;
  // WA Web QR: serialized session/auth state). Always encrypted at rest.
  configEncrypted String
  // For WA Web QR: phone the clinic paired with their device.
  pairedPhoneE164 String?
  pairedAt        DateTime?
  isActive        Boolean @default(true)
  updatedAt       DateTime @updatedAt
}

// ───────── Webhooks ─────────

model WebhookEvent {
  id           String    @id @default(cuid())
  // "TWILIO_WA" | "WA_WEB_QR" | "MORNING" | …
  provider     String
  externalId   String?   @unique
  rawPayload   Json
  processedAt  DateTime?
  errorMessage String?
  receivedAt   DateTime  @default(now())
}
```

Naming notes: cuid IDs (URL-safe, sortable, no PII), all monetary fields in
integer cents to avoid float drift, all timestamps stored UTC and rendered in
clinic timezone by `packages/utils/date`.

---

## 5. Coding Standards & Best Practices

### 5.1 The Separation Rule (non-negotiable)

> Utility logic, date/time calculations, formatters, validators, and any non-trivial
> branching MUST live in dedicated files under `packages/utils/` or in a domain
> service. They MUST NEVER be written inline inside a React component, a Next.js
> page, a NestJS controller, or a route handler.

**What this means concretely**

| Layer                    | Allowed                                                                    | Forbidden                                              |
| ------------------------ | -------------------------------------------------------------------------- | ------------------------------------------------------ |
| React component (`.tsx`) | JSX, hooks, calling pure helpers and React Query                           | Date math, regex, money math, business branching       |
| Next.js Server Action    | Auth check, call to NestJS API, return shape                               | Validation logic, formatting, business rules           |
| NestJS Controller        | Decorator routing, DTO binding, calling its service                        | Database calls, calculations, string building          |
| NestJS Service           | Orchestration, transactions, calling pure utils                            | Inline date math (use `utils/date`), inline formatting |
| `packages/utils/*`       | Pure functions only, no I/O, no `Date.now()`\* unless `now` is a parameter | Side effects, network, DB, console.log                 |

\* `now: Date` is always passed in to date utilities so they remain deterministic
and unit-testable.

**Folder layout for utilities**

```
packages/utils/src/
├── date/
│   ├── range.ts            // overlapsRange, dayBoundary, weekRange…
│   ├── recurrence.ts       // expandRRule, nextOccurrence
│   ├── timezone.ts         // toClinicTime, toUtc
│   └── index.ts
├── phone/
│   └── normalizeE164.ts
├── money/
│   ├── format.ts           // formatILS(amountCents)
│   └── parse.ts
├── soap/
│   └── validateSoap.ts
├── appointment/
│   └── statusTransitions.ts // pure reducer
└── http/
    └── apiError.ts
```

**Enforcement**

- ESLint: configure `no-restricted-syntax` to forbid `new Date(`, `Date.now(`,
  and arithmetic with `*` on `Date` objects inside `apps/web/**` and any
  `*.controller.ts` file. Bypass only via the `utils` package.
- ESLint `import/no-cycle`, `boundaries/element-types` (we'll use
  `eslint-plugin-boundaries`) to forbid Next.js components from importing
  Prisma client and to forbid controllers from importing Prisma directly
  (services only).
- Code review checklist (in `.github/pull_request_template.md`) reminds the
  reviewer to flag inline logic.

### 5.2 TypeScript

- `strict: true`, `noUncheckedIndexedAccess: true`, `exactOptionalPropertyTypes: true`,
  `noImplicitOverride: true` in `tsconfig.base.json`.
- No `any`. `unknown` + narrowing only.
- Shared DTOs/contracts live in `packages/shared` as **Zod schemas**;
  TS types are inferred via `z.infer`. The same schemas are reused by:
  - NestJS validation pipe (`ZodValidationPipe`)
  - React Hook Form resolvers in the web app
    This eliminates DTO drift between frontend and backend.

### 5.3 React / Next.js

- Components in PascalCase files, one component per file.
- Co-locate component + its styles + its tests:
  `Button/Button.tsx`, `Button/Button.module.css`, `Button/Button.test.tsx`.
- **Styling: CSS Modules exclusively.** No CSS-in-JS library is permitted
  anywhere in `apps/web` or `packages/ui` — no Emotion, no styled-components,
  no Tailwind, no inline `style={...}` for anything beyond truly dynamic
  values that can't be expressed via a class (e.g., a computed pixel offset
  from drag-and-drop).
- Each component owns one `*.module.css` sibling file. Class names are
  authored in `kebab-case` inside the CSS file (e.g. `.primary-button`) and
  consumed as `styles.primaryButton` (Next.js camelCases automatically). Use
  `clsx` for conditional class composition; never build class names with
  string concatenation.
- **Design tokens** (colors, spacing scale, type scale, radii, shadows,
  z-index layers, status colors for appointment statuses) live as CSS custom
  properties in `apps/web/src/styles/tokens.css`, imported once from the root
  layout. Component modules reference them via `var(--color-primary-500)` —
  never hard-code hex/px values inside a module.
- A `:global` reset + element defaults live in `apps/web/src/styles/globals.css`.
  Nothing else may use `:global` selectors.
- Theming (future dark mode, per-clinic color override): toggle a
  `data-theme` attribute on `<html>` and override tokens in a scoped block
  inside `tokens.css`. Components stay token-driven and need no changes.
- React Query for all server state. No `useEffect` for data fetching.
- Forms: React Hook Form + Zod resolver from `packages/shared`.
- Feature folders, not type folders: `src/features/calendar/`, `src/features/patients/`.

**Enforcement of the styling rule**

- ESLint `no-restricted-syntax`: forbid JSX `style` attribute literals with
  more than 2 properties (escape hatch only for dynamic single values).
- ESLint `no-restricted-imports`: forbid any import from `@emotion/*`,
  `styled-components`, `@stitches/*`, `tailwindcss`. CI fails the build if
  one slips in.
- Stylelint with `stylelint-config-standard` + a custom rule that flags raw
  hex colors and raw pixel values outside `tokens.css` and `globals.css`,
  pushing all design constants through tokens.

### 5.4 NestJS

- One module per bounded context: `AuthModule`, `ClinicModule`, `PatientModule`,
  `AppointmentModule`, `TreatmentTypeModule`, `WhatsAppModule`, `InvoiceModule`,
  `WebhookModule`, `AdminModule`.
- Controller → Service → Repository (Prisma) layering. Repositories thin —
  encapsulate Prisma queries only when the query is reused; otherwise services
  call Prisma directly through the tenant-scoped client.
- DTO classes derived from Zod schemas via `createZodDto` (using
  `nestjs-zod`).
- Every endpoint has a Swagger decorator; OpenAPI spec generated at
  `/api/docs`.

### 5.5 Database / Prisma

- All migrations checked in (`packages/db/prisma/migrations`).
- No raw SQL unless wrapped in a service method with a clear comment.
- Seed script in `packages/db/prisma/seed.ts` creates a demo clinic + user +
  treatment types for local dev.
- Soft-delete via `deletedAt` on `Patient` only (regulatory: medical records).
  Hard-delete elsewhere.

### 5.6 Testing

Three layers, each with a clear contract about what it proves and where it lives.

**Layer 1 — Unit tests (Jest)**

- Target: `packages/utils/*` and all pure functions in `packages/shared`.
- Coverage gate: **≥ 80%** lines/branches in `packages/utils`. CI fails below.
- Fast feedback (<5s for the whole utils suite); no I/O, no network, no Date drift.

**Layer 2 — API E2E tests (Jest + Supertest)** — _mandatory for every NestJS feature_

- Location: `apps/api/test/e2e/<module>/*.e2e-spec.ts`. Separate Jest config
  (`jest-e2e.json`) from unit tests so they run in their own CI job.
- Bootstrap: `Test.createTestingModule({ imports: [AppModule] }).compile()`,
  then `app.init()`, then drive HTTP via `supertest(app.getHttpServer())`.
- Real Postgres via **testcontainers** (a fresh ephemeral container per test
  file, or one container per worker with per-test schema reset via
  `prisma migrate deploy` + truncation helper).
- External providers (Twilio, Morning) are swapped out by overriding the
  provider tokens with **in-memory fakes** at module-build time
  (`overrideProvider(TwilioWhatsAppProvider).useClass(FakeNotificationProvider)`).
  Tests assert on what was _sent to the fake_, never on the real network.
- **Each endpoint must have E2E coverage proving:**
  1. **Auth guard** — request without/with-wrong token returns 401/403.
  2. **Tenant isolation** — user from clinic A cannot read/write clinic B's
     rows; explicit cross-tenant probe per resource.
  3. **DTO validation** — invalid payload returns 400 with the expected
     validation error shape (driven by the same Zod schema that the
     frontend uses; this is the most important test, because it locks the
     contract).
  4. **Happy path** — full request → DB row → response shape round-trip.
  5. **Domain-relevant edge cases** — e.g., double-booking on appointments,
     status-transition guards, webhook idempotency.
- Coverage gate: **≥ 75%** statements on `apps/api/src/**/*.{controller,service}.ts`.

**Layer 3 — Frontend E2E tests (Cypress)** — for user-flow correctness

- Location: `apps/web/cypress/e2e/*.cy.ts`.
- Runs against a dockerized full stack (web + api + Postgres + fake provider
  servers) booted by `docker compose -f docker-compose.e2e.yml up -d`.
- Database seeded fresh per spec via a Cypress task that calls a test-only
  `POST /test/reset-and-seed` route on the API (only mounted when
  `NODE_ENV=test`).
- Network deterministic: notification + invoice providers replaced with
  HTTP-listening fakes whose responses Cypress can introspect via tasks.
- **The four PRD Primary User Flows must each have a dedicated Cypress spec**
  (see §7 for the explicit mapping). These are the contractual acceptance
  tests for the MVP — green here = ship-ready.
- No snapshot tests for UI — they rot. Test behavior and visible outcomes
  (text in the DOM, calendar block colors, modal transitions), not markup.

**Per-milestone testing obligation (Definition of Done)**
A milestone is not "done" until:

- Every controller/endpoint it adds has Layer-2 coverage with the five
  assertions above.
- Every utility it adds has Layer-1 unit tests at 80%+.
- Any new user flow it touches has a passing Cypress spec (or the flow's
  spec is updated). The four PRD flows specifically are introduced/extended
  in M5, M6, M7, M8 — see §7.
- `pnpm turbo run test test:e2e:api test:e2e:web` is green locally and in CI.

### 5.7 Security baseline

- Helmet on Nest, strict CSP on Next, CSRF protection on cookie-bearing endpoints.
- Bcrypt cost 12, JWT secrets ≥ 256 bits, refresh tokens hashed in DB.
- Webhook signature verification mandatory.
- All secrets via env vars; `.env.example` documents every key, real `.env`
  never committed.
- Input validation at every API boundary via Zod.
- Audit log table flagged for post-MVP (M10+).

### 5.8 Conventions

- Conventional Commits (`feat:`, `fix:`, `chore:`…).
- Branch names: `<type>/<short-slug>` (`feat/appointment-recurrence`).
- PR title = squash commit message.
- Changesets for any future package versioning.

---

## 6. Critical Files (where work will land)

| Concern                           | Path                                                 |
| --------------------------------- | ---------------------------------------------------- |
| Prisma schema                     | `packages/db/prisma/schema.prisma`                   |
| Shared Zod contracts              | `packages/shared/src/schemas/*.ts`                   |
| Date utilities                    | `packages/utils/src/date/*.ts`                       |
| Auth module                       | `apps/api/src/auth/*`                                |
| Tenant context + Prisma extension | `apps/api/src/common/tenant/*`                       |
| Appointment domain                | `apps/api/src/appointments/*`                        |
| Notification service + interfaces | `apps/api/src/notifications/notification.service.ts` |
| Notification providers            | `apps/api/src/notifications/providers/*`             |
| Invoice provider abstraction      | `apps/api/src/invoices/providers/*`                  |
| Calendar feature                  | `apps/web/src/features/calendar/*`                   |
| Patient feature                   | `apps/web/src/features/patients/*`                   |
| Marketing site                    | `apps/web/src/app/(marketing)/*`                     |
| Dashboard shell                   | `apps/web/src/app/(dashboard)/*`                     |

---

## 7. Verification

Acceptance has two halves:

### 7.1 Frontend acceptance — Cypress specs for the four PRD user flows

These four specs **are** the MVP acceptance contract. Each must pass against
the dockerized full stack with the in-memory fake notification + invoice
providers.

| #   | PRD Primary User Flow                  | Cypress spec                                              | Lands in |
| --- | -------------------------------------- | --------------------------------------------------------- | -------- |
| 1   | New Patient & Appointment flow         | `apps/web/cypress/e2e/new-patient-and-appointment.cy.ts`  | M5       |
| 2   | Daily Routine (treat + SOAP + receipt) | `apps/web/cypress/e2e/daily-routine.cy.ts`                | M8       |
| 3   | Existing Patient Appointment flow      | `apps/web/cypress/e2e/existing-patient-appointment.cy.ts` | M5       |
| 4   | Automated WhatsApp Confirmation flow   | `apps/web/cypress/e2e/whatsapp-confirm.cy.ts`             | M7       |

Each spec asserts the exact sequence in the PRD step-by-step (modal opens →
nested form → save → patient auto-selected → block renders, etc.), driving
the UI through visible affordances only.

### 7.2 Backend acceptance — Supertest E2E suite

Every NestJS module ships with a `*.e2e-spec.ts` file in `apps/api/test/e2e/`
that satisfies the five required assertions from §5.6 (auth, tenant
isolation, DTO validation, happy path, edge cases). Required modules at
launch: `auth`, `patients`, `treatment-types`, `appointments`, `soap-notes`,
`notifications`, `webhooks-twilio`, `invoices`, `admin`.

Webhook specs also lock down idempotency, signature verification, and
status-transition correctness — these are the production-incident surfaces.

### 7.3 Final pre-launch gates

- `pnpm turbo run lint typecheck test test:e2e:api test:e2e:web build`
  green at the repo root.
- `pnpm --filter @clinic/db prisma migrate deploy` runs cleanly against an
  empty Postgres.
- All four Cypress PRD specs green in CI on the `main` branch.
- Per-module Supertest suites green and coverage gates met
  (utils ≥ 80%, api controllers/services ≥ 75%).
- `/api/docs` (Swagger) renders every endpoint and matches the Zod schemas
  the frontend imports.
- Manual smoke on staging: a real Twilio reminder is sent to a personal
  number and a real reply round-trips to `CONFIRMED`.
- Lighthouse on `/` ≥ 90 for performance, accessibility, SEO.

---

## 8. Confirmed Strategic Decisions

Resolved with the user before this plan was finalized:

| Decision              | Choice                                                                                                                                                                 |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Notification provider | **Twilio WhatsApp in v1**, behind a **transport-agnostic `NotificationService`** so a future per-clinic QR-paired WhatsApp Web provider can be added without rewrites. |
| Invoicing provider    | **Morning** in M8; iCount adapter scaffolded behind a feature flag for a follow-up release.                                                                            |
| Tenancy in v1         | **Solo practitioner per clinic.** Schema models the relationship for future multi-user, but UI/permissions assume one user per clinic.                                 |
| Hosting target        | **Vercel** (web) + **Fly.io** (api) + **Neon** (Postgres) + **Cloudflare R2** (files).                                                                                 |
