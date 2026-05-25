# Phase 0 Research: Clinic Management Platform

All technical unknowns were resolved before planning. The repository root `plan.md` already
records the architecture and the "Confirmed Strategic Decisions" agreed with the user, so no
`NEEDS CLARIFICATION` items remain. This document consolidates those decisions in the
Decision / Rationale / Alternatives format.

## 1. Monorepo tooling

- **Decision**: pnpm workspaces + Turborepo.
- **Rationale**: First-class workspace protocol, faster installs than npm/yarn, and Turbo's
  shared caching for `lint`, `typecheck`, `test`, and `build` keeps CI and local loops fast.
- **Alternatives considered**: npm/yarn workspaces (slower, weaker workspace protocol); Nx
  (more powerful but heavier than this project needs — rejected per the Simplicity principle).

## 2. Frontend framework & data flow

- **Decision**: Next.js 14+ (App Router) + React 18. Marketing pages are SSG/ISR; the
  authenticated dashboard is a client shell using React Query against the NestJS API. Server
  Actions, when used, are thin proxies to the API.
- **Rationale**: One framework covers SEO-critical marketing pages and the app shell. No SSR
  data fetching on protected routes keeps a single authoritative data path (the API).
- **Alternatives considered**: SSR data fetching in the dashboard (rejected — duplicates the
  API's data path and complicates auth); a separate SPA + static marketing site (rejected —
  two build systems for no gain).

## 3. Styling

- **Decision**: CSS Modules exclusively, with design tokens as CSS custom properties in
  `tokens.css` and a single `globals.css` reset. `clsx` for conditional classes.
- **Rationale**: Mandated by the constitution (Principle VII). Zero runtime cost, no
  CSS-in-JS bundle, token-driven theming for future dark mode / per-clinic colors.
- **Alternatives considered**: Tailwind, Emotion, styled-components — all forbidden by the
  constitution and enforced against via ESLint `no-restricted-imports` + Stylelint.

## 4. Backend framework & layering

- **Decision**: NestJS 10 on the Express adapter. Controller → Service → Prisma layering;
  controllers handle only routing and DTO binding; services hold all business logic.
- **Rationale**: Module-per-bounded-context maps cleanly to the domain; dependency injection
  supports the adapter pattern and test-time provider overrides; aligns with SOLID and the
  Separation of Concerns principle.
- **Alternatives considered**: Express/Fastify directly (rejected — no DI, more boilerplate
  for guards/pipes/scheduling); Next.js API routes only (rejected — no single authoritative
  API surface for future mobile clients and webhooks).

## 5. Database & ORM

- **Decision**: PostgreSQL 16 + Prisma 5. The generated client is exported from
  `packages/db` so the API and any future workers share one client.
- **Rationale**: Relational integrity fits the clinic domain; Prisma gives typed queries,
  checked-in migrations, and a client extension hook used for tenancy.
- **Alternatives considered**: TypeORM (weaker type-safety); Drizzle (less mature migration
  story at decision time); MongoDB (rejected — the domain is strongly relational).

## 6. Multi-tenancy strategy

- **Decision**: Row-level tenancy by `clinicId` on every domain table. A request-scoped
  `TenantContext` provider is populated from the JWT; a Prisma extension auto-applies
  `where: { clinicId }` on reads and populates it on writes.
- **Rationale**: Schema-per-tenant carries too much operational cost for solo practitioners.
  Centralizing isolation in one extension means correctness does not depend on per-endpoint
  diligence (Principle VI).
- **Alternatives considered**: Schema-per-tenant and database-per-tenant (both rejected —
  operational overhead); manual `clinicId` filters per query (rejected — error-prone).

## 7. Calendar component

- **Decision**: FullCalendar (`@fullcalendar/react` + `timegrid` + `interaction`).
- **Rationale**: Drag-and-drop and resize out of the box, mature recurrence support, weekly
  and daily views, Apache-2 license.
- **Alternatives considered**: react-big-calendar (weaker drag/resize ergonomics); a custom
  calendar (rejected — large effort, violates Simplicity).

## 8. Recurrence model

- **Decision**: Store recurring appointments as a single `RecurrenceRule` (RFC-5545 RRULE)
  plus materialized concrete `Appointment` rows for the next ~12 weeks; a nightly cron
  extends the window.
- **Rationale**: Materialized rows keep calendar queries simple and let any single
  occurrence be rescheduled or cancelled independently of the series.
- **Alternatives considered**: Pure on-the-fly RRULE expansion (rejected — complicates
  per-occurrence edits and conflict detection).

## 9. Time & date handling

- **Decision**: All timestamps stored in UTC; rendered in clinic timezone (default
  `Asia/Jerusalem`). All date math via `packages/utils/date` using `date-fns-tz`, with the
  current time always passed in as a parameter for deterministic tests.
- **Rationale**: Avoids DST/timezone drift; keeps date utilities pure and unit-testable
  (Principle II).
- **Alternatives considered**: Inline `new Date()` math (forbidden by ESLint rules); Luxon
  / Moment (date-fns-tz is lighter and tree-shakeable).

## 10. Notification transport (WhatsApp)

- **Decision**: A transport-agnostic `NotificationService` with an `INotificationProvider`
  interface. v1 concrete provider is `TwilioWhatsAppProvider`; the active provider is
  resolved per clinic from `ClinicNotificationConfig`. Pattern matching, reminder lookup,
  and status transitions live in the service — providers are dumb pipes.
- **Rationale**: The strategic roadmap is to migrate to a self-hosted QR-paired WhatsApp Web
  provider so each clinic uses its own number. Keeping transport behind an interface makes
  that a config change, not a code change. Twilio is the fastest path for v1.
- **Alternatives considered**: Calling Twilio directly from business code (rejected — bakes
  in the vendor); building the QR provider first (rejected — slower to MVP).

## 11. Inbound webhook idempotency & security

- **Decision**: Every inbound webhook persists a `WebhookEvent` row (unique on the provider
  message id) before processing; duplicates are no-ops. Twilio requests are verified via
  `X-Twilio-Signature` (HMAC-SHA1) before any processing.
- **Rationale**: Webhooks are the production-incident surface; idempotency and signature
  verification prevent duplicate status transitions and spoofed messages.
- **Alternatives considered**: Processing without a dedup table (rejected — duplicate
  deliveries are common and would double-apply transitions).

## 12. Invoicing integration

- **Decision**: An `IInvoiceProvider` adapter with `MorningInvoiceProvider` first; iCount
  adapter scaffolded behind a feature flag. Provider API keys encrypted at rest (AES-256-GCM).
- **Rationale**: Morning is the Israeli-market priority; the adapter shape lets iCount land
  later without touching call sites. Encryption protects per-clinic credentials.
- **Alternatives considered**: Hard-coding a single provider (rejected — mirrors the
  notification anti-pattern).

## 13. Cron / scheduled work

- **Decision**: `@nestjs/schedule` inside the NestJS API, executed only by the instance
  flagged `WORKER_ENABLED=true` to avoid duplicate sends in multi-instance deployments.
- **Rationale**: Keeps the MVP single-process and simple; the reminder job and the
  recurrence-window extender are light.
- **Alternatives considered**: BullMQ workers (deferred — noted as a post-MVP extraction);
  external cron (rejected — loses access to the app's services and tenancy).

## 14. Object storage for attachments

- **Decision**: S3-compatible storage with presigned PUT uploads — MinIO in dev, Cloudflare
  R2 in prod. MIME allowlist and size cap enforced in the DTO.
- **Rationale**: Keeps large files out of Postgres; presigned uploads avoid proxying file
  bytes through the API.
- **Alternatives considered**: Storing files in the database (rejected — bloats the DB);
  proxying uploads through the API (rejected — unnecessary load).

## 15. Testing stack

- **Decision**: Jest unit tests for `packages/utils`/`packages/shared`; Jest + Supertest +
  testcontainers (ephemeral Postgres) for API E2E; Cypress for web user-flow E2E. External
  providers replaced with in-memory/HTTP fakes. No UI snapshot tests.
- **Rationale**: Mandated by the constitution (Principle V) and detailed in `plan.md` §5.6;
  real Postgres in API E2E catches migration drift; fakes keep tests deterministic.
- **Alternatives considered**: Mocking the database in API tests (rejected — masks migration
  and query bugs); snapshot tests (rejected — they rot and assert markup, not behavior).

## 16. Hosting

- **Decision**: Web on Vercel, API on Fly.io, PostgreSQL on Neon, files on Cloudflare R2.
- **Rationale**: Each service is matched to a managed platform that fits it; marketing
  routes are CDN-cached, the dashboard is not.
- **Alternatives considered**: A single VPS for everything (rejected — more ops burden);
  all-in on one cloud (not required for this scale).

## 17. Secure in-app attachment viewer (PHI) — M6.1

- **Decision**: Add a new endpoint `GET /patients/:id/attachments/:attachmentId/view-url`
  that issues a presigned S3 GET URL with a **60-second** TTL and WITHOUT the
  `response-content-disposition: attachment` query parameter, so the browser renders the
  object inline. The web client `fetch`es that URL into a `Blob`, calls
  `URL.createObjectURL(blob)`, and feeds the resulting `blob:` URL into an `<iframe>` inside
  a modal over the patient profile. On unmount, `URL.revokeObjectURL` releases the blob and
  the iframe is removed so the PHI is dropped from the renderer's memory.
- **Rationale**: PHI must never appear in a place the user (or a shoulder-surfer, or a
  shared browser history sync) can re-open after the session ends.
  - Opening a presigned S3 URL in a new tab puts the **bytes** in the disk cache AND the
    **URL** in browser history; both are durable and outlive the modal. The blob-URL
    approach keeps the URL ephemeral (only `blob:<origin>/<uuid>`, opaque to history) and
    the bytes confined to the page's heap.
  - The 60-second TTL is the smallest window that survives a slow first byte while still
    being too short to be useful if intercepted. We deliberately do not reuse the existing
    300-second download TTL — different threat model, different number.
  - The audit row is written **synchronously before** the URL is minted so a successful
    `200` response always corresponds to a logged access; if the audit `INSERT` fails the
    user gets a `500` and no URL is leaked.
- **Alternatives considered**:
  - **Stream bytes through the API as a proxy** (e.g. `GET /…/attachments/:id/view` returns
    `application/pdf`, no presigned URL ever leaves the API). Strongest PHI posture (the
    storage URL never exists client-side) but adds streaming infrastructure (range requests,
    backpressure, doubled egress through Fly.io). Deferred — the blob-fetch pattern already
    keeps the URL out of history and the API can switch to proxy later without changing the
    client contract.
  - **Reuse the existing 300 s download URL and just open it in an `<iframe>`**. Cheaper but
    leaves the presigned URL on the DOM and in network logs for 5 minutes; rejected.
  - **Audit log via NestJS interceptor on every read**. Cleaner cross-cutting story, but
    M6.1 only needs one call site (the new `view-url` endpoint) and the interceptor would
    over-fire on noise routes. Deferred to a hardening pass.
- **Audit scope in M6.1**: only `ATTACHMENT_VIEW` is wired. The `AuditAction` enum and the
  `AuditLog` table are shaped so that adding `ATTACHMENT_DOWNLOAD` (and later SOAP/patient
  reads) is a one-line service-side change. Extending to download is flagged as M10
  hardening, not M6.1.
- **Iframe hardening**: the `<iframe>` is rendered with `sandbox="allow-same-origin"` (no
  `allow-scripts`) and `referrerpolicy="no-referrer"`. The MIME allowlist (`image/*`,
  `application/pdf`) is reused from `packages/shared/attachment.ts`, and the View button is
  only shown for MIMEs that browsers render inline — a pure helper
  `isInlineViewableMime(mimeType)` in `packages/utils/attachment/` is the single source of
  truth.
- **Why the React Query layer does NOT cache the blob**: caching PHI bytes on the
  client across modal opens defeats the purpose. The `viewBlob` lives only in
  `useState` inside `AttachmentViewerModal`, is cleared on unmount, and the React Query
  cache holds only the (already-expired-by-the-time-you-need-it) URL string with
  `gcTime: 0`.

## Open items

None. All Technical Context fields are resolved; the Constitution Check gate passed with no
violations (re-verified after M6.1 design).
