# Tasks: Production-Readiness & Launch — Sub-phase 009-A (Hardening)

**Input**: Design documents from `specs/009-production-readiness/`

**Scope**: 009-A only — the launch gate. Sub-phases B, C, D are not in this file.

**Prerequisites**: `plan.md`, `proposal.md`, `data-model.md`, `research.md` (R1–R11)

**Tests**: Per the project constitution (Principle V — Test-Backed Delivery), tests are MANDATORY. Every new API endpoint and security control ships Supertest E2E coverage (Auth / Tenant Isolation / Validation / Happy Path); new utils ship Jest unit tests covering edge cases; new UI flows ship Cypress E2E specs.

---

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no unresolved dependencies)
- **[Story]**: Hardening story label (US1–US5)
- All file paths are relative to repo root

---

## ⚠️ Manual Prerequisite — Start Immediately (Calendar Task)

> **ACTION REQUIRED BEFORE ANY CODE SHIPS TO PRODUCTION**
>
> Twilio WhatsApp business sender registration has a multi-day Meta business-verification lead time routed through the Twilio console. This is **console clicks, not engineering work** — but it must be started now so 009-C is not blocked.
>
> - Log in to Twilio console → Messaging → Senders → WhatsApp → register a business number.
> - Budget 3–7 calendar days for Meta verification.
> - Use the Twilio WhatsApp Sandbox (`whatsapp:+14155238886`) for all 009-C dev/test work in the meantime.
> - Record the approved sender ID in `ClinicNotificationConfig.whatsappSenderId` once approved.

---

## Phase 1: Setup

**Purpose**: Install new dependencies and create the shared error schema consumed by all 009-A work.

- [x] T001 Install API dependencies: add `@nestjs/throttler`, `@nestjs/schedule`, `@sentry/nestjs`, `compression` to `apps/api/package.json` and run `pnpm install`
- [x] T002 [P] Install web dependency: add `@sentry/nextjs` to `apps/web/package.json` and run `pnpm install`
- [x] T003 [P] Create `apiErrorSchema` Zod schema in `packages/shared/src/schemas/api-error.ts` (shape: `{ statusCode: z.number(), error: z.string(), message: z.string().or(z.array(z.string())), requestId: z.string().optional() }`); export `ApiErrorDto` as `z.infer<typeof apiErrorSchema>`; re-export from `packages/shared/src/index.ts`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Database schema changes that MUST land before any user-story implementation. SoapNote needs its `clinicId` column before it can join `TENANT_MODELS`; the `ATTACHMENT_DOWNLOAD` enum value must exist before the audit service call is added.

**⚠️ CRITICAL**: No user-story work can begin until all three migration steps for SoapNote are complete and `prisma migrate dev` has run successfully.

- [x] T004 Create Prisma migration — step 1 (expand): add nullable `clinicId String?` field and `Clinic` relation to `SoapNote` in `packages/db/prisma/schema.prisma`; run `pnpm --filter @clinic/db prisma migrate dev --name add_soap_note_clinic_id_nullable`
- [x] T005 Create Prisma migration — step 2 (backfill): write a raw SQL migration that executes `UPDATE "SoapNote" SET "clinicId" = p."clinicId" FROM "Patient" p WHERE "SoapNote"."patientId" = p.id`; run `pnpm --filter @clinic/db prisma migrate dev --name backfill_soap_note_clinic_id`
- [x] T006 Create Prisma migration — step 3 (contract): make `clinicId String` NOT NULL and add `@@index([clinicId, createdAt])` on `SoapNote` in `packages/db/prisma/schema.prisma`; run `pnpm --filter @clinic/db prisma migrate dev --name soap_note_clinic_id_not_null`
- [x] T007 [P] Add `ATTACHMENT_DOWNLOAD` to the `AuditAction` enum in `packages/db/prisma/schema.prisma`; run `pnpm --filter @clinic/db prisma migrate dev --name add_audit_action_attachment_download`

**Checkpoint**: All migrations green — foundation ready for user-story implementation.

---

## Phase 3: API Security Core (US1) 🎯 P0 Launch Blockers

**Goal**: All critical API security baselines enforced — standard error envelope, rate limiting, time-boxed lockout fix, full env validation, Swagger gating, graceful shutdown, compression, and explicit cookie-clear options.

**Independent Test**: Boot the API, hit `/auth/login` 6 times in quick succession → 6th returns 429; hit it with a wrong password 5 times → account locked; wait 15 min (or mock time) → login succeeds; submit invalid body → response matches `apiErrorSchema` shape; `/api/docs` is unreachable with `NODE_ENV=production`.

### Tests for US1 (REQUIRED — Constitution Principle V)

- [x] T008 [US1] Add Supertest E2E tests for `ThrottlerModule` and lockout to `apps/api/src/auth/auth.e2e-spec.ts`:
  - 429 after the configured threshold on `POST /auth/login`
  - 429 after threshold on `POST /auth/signup`
  - Time-boxed lockout: 5 wrong passwords → lock → simulated window expiry → successful login clears lock
  - `NODE_ENV=test` disables throttling so existing tests are unaffected
- [x] T009 [P] [US1] Add Supertest E2E test for `AllExceptionsFilter` error envelope shape to `apps/api/test/e2e/common/all-exceptions-filter.e2e-spec.ts`:
  - Prisma `P2025` (not-found) maps to 404 with `apiErrorSchema` body
  - Unknown exception maps to sanitized 500 (no stack trace in body)
  - `requestId` is present in all error responses when `x-request-id` header is sent

### Implementation for US1

- [x] T010 [US1] Create `AllExceptionsFilter` in `apps/api/src/common/filters/all-exceptions.filter.ts`: catch `PrismaClientKnownRequestError` (P2002→409, P2025→404), `HttpException` pass-through, all else → sanitized 500; never expose stack or query in non-development environments; log full error via pino with `requestId`; return `ApiErrorDto`-shaped body
- [x] T011 [US1] Register `AllExceptionsFilter` globally as `APP_FILTER` in `apps/api/src/app.module.ts`
- [x] T012 [US1] Register `ThrottlerModule.forRoot()` in `apps/api/src/app.module.ts` with a default bucket (100 req/min) and named buckets: `login` 5/min, `signup` 3/min, `refresh` 10/min; throttling skipped in `NODE_ENV=test` via guard
- [x] T013 [US1] Create `ThrottlerBehindProxyGuard` in `apps/api/src/common/guards/throttler-behind-proxy.guard.ts` that reads the real client IP from `x-forwarded-for`; registered as global guard in `apps/api/src/app.module.ts`; `app.set('trust proxy', 1)` added in `apps/api/src/main.ts`
- [x] T014 [US1] Apply `@Throttle({ login: {} })`, `@Throttle({ signup: {} })`, `@Throttle({ refresh: {} })` decorators on the respective endpoint handlers in `apps/api/src/auth/auth.controller.ts`
- [x] T015 [US1] Fix time-boxed lockout in `apps/api/src/auth/auth.service.ts`:
  - Changed lock check to `lockedAt > new Date(Date.now() - 15 * 60 * 1000)`
  - On successful login after window expiry, resets `failedLoginAttempts = 0` and `lockedAt = null`
- [x] T016 [P] [US1] Expanded the Zod env schema in `apps/api/src/config/env.validation.ts`: added `DATABASE_URL`, `JWT_ACCESS_SECRET` (min 32), `JWT_ACCESS_TTL_SECONDS`, `JWT_REFRESH_TTL_SECONDS`, `FRONTEND_URL`, `NODE_ENV`
- [x] T017 [P] [US1] Added production env assertion inline in `apps/web/next.config.mjs`; created `apps/web/src/lib/env.ts` for runtime use
- [x] T018 [US1] Updated `apps/api/src/main.ts`: Swagger gated by `NODE_ENV !== 'production'`; added `enableShutdownHooks()`; added `compression()` middleware; set `trust proxy 1`
- [x] T019 [US1] Fixed explicit cookie-clear options in `apps/api/src/auth/auth.controller.ts`: `refresh` and `logout` handlers now pass `cookieOptions(secure)` and `indicatorCookieOptions(secure)` to `clearCookie`

**Checkpoint**: US1 complete — API has a standard error envelope, rate limiting, time-boxed lockout, full env validation, and production API posture. Test with: `pnpm --filter api test:e2e`.

---

## Phase 4: SoapNote Tenant Isolation (US2) 🎯 P0 Launch Blocker

**Goal**: `SoapNote` is covered by the automatic Prisma tenant extension; cross-tenant SOAP reads are structurally impossible without per-query diligence.

**Independent Test**: Clinic A's authenticated user calls `GET /patients/:id/soap-notes` where `:id` belongs to Clinic B → 404. Clinic A's user can read their own clinic's SOAP notes normally.

**Depends on**: Phase 2 (T004–T006 — `clinicId` column must exist before this code runs)

### Tests for US2 (REQUIRED — Constitution Principle V)

- [x] T020 [US2] Added cross-tenant Supertest probe to `apps/api/test/e2e/soap-notes/soap-notes.e2e-spec.ts`: new "clinicId structural isolation (B1)" describe block; clinic A cannot GET or PATCH clinic B's note by id → 404

### Implementation for US2

- [x] T021 [US2] Added `'SoapNote'` to `TENANT_MODELS` in `apps/api/src/common/tenant/tenant-prisma.ts`; Prisma client regenerated
- [x] T022 [US2] Retained existing nested `patient: { clinicId }` filters in `apps/api/src/soap-notes/soap-note.service.ts` as defense-in-depth; added explicit `clinicId` to `create` data (required by Prisma NOT NULL column); `clinicId` added to `soapNoteSelect`

**Checkpoint**: US2 complete — SoapNote tenant isolation is structural. Cross-tenant probe must be green.

---

## Phase 5: Observability (US3) 🎯 P0 Launch Blocker

**Goal**: Bearer tokens and cookies are never written to logs; every error is captured in Sentry with a request ID that correlates across the Vercel → Railway proxy hop.

**Independent Test**: Make an API request with an `Authorization: Bearer xxx` header → check pino output → `authorization` is `[REDACTED]`. Trigger a 500 → error appears in Sentry with a `requestId` tag that matches the value in the response body.

**Depends on**: T010 (AllExceptionsFilter must exist to wire Sentry)

### Tests for US3 (REQUIRED — Constitution Principle V)

- [ ] T023 [US3] Add unit tests in `apps/api/src/logger/logger.spec.ts` (or equivalent):
  - Assert the pino redaction paths include `req.headers.authorization`, `req.headers.cookie`, `*.password`, `*.accessToken`, `*.refreshToken`
  - Assert the censor value is `[REDACTED]`
- [ ] T024 [P] [US3] Add Supertest assertion to the AllExceptionsFilter spec (`apps/api/src/common/filters/all-exceptions.filter.e2e-spec.ts`): a triggered 500 returns a body whose `requestId` matches the `x-request-id` header sent in the request

### Implementation for US3

- [ ] T025 [US3] Configure pino-http redaction in `apps/api/src/main.ts`: add `redact: { paths: ['req.headers.authorization', 'req.headers.cookie', 'res.headers["set-cookie"]', '*.password', '*.accessToken', '*.refreshToken'], censor: '[REDACTED]' }` to the pino logger options
- [ ] T026 [US3] Add request-id correlation in `apps/api/src/main.ts`: configure pino-http `genReqId` to prefer `req.headers['x-request-id'] ?? req.headers['x-vercel-id'] ?? uuid()`; ensure `AllExceptionsFilter` reads `req.id` and includes it as `requestId` in the error response body
- [ ] T027 [US3] Configure `@sentry/nestjs` in `apps/api/src/main.ts`: call `Sentry.init()` with `dsn` from env, `environment: process.env.NODE_ENV`, `tracesSampleRate: 0.1`; add `beforeSend` that strips request bodies and PII; update `AllExceptionsFilter` in `apps/api/src/common/filters/all-exceptions.filter.ts` to call `Sentry.captureException(error)` and tag the event with `requestId`
- [ ] T028 [P] [US3] Configure `@sentry/nextjs` in `apps/web`:
  - Create `apps/web/sentry.client.config.ts`, `apps/web/sentry.server.config.ts`, `apps/web/sentry.edge.config.ts` with DSN from env and PII scrubbing (`beforeSend` strips user input)
  - Wrap `apps/web/next.config.mjs` export with `withSentryConfig(nextConfig, { silent: true, hideSourceMaps: false })`
- [ ] T029 [P] [US3] Set up uptime monitoring: document in `docs/runbooks/uptime.md` the UptimeRobot/Better Stack configuration for `GET /health` and the marketing homepage; confirm the existing health endpoint at `apps/api/src/health/` exists (or create `apps/api/src/health/health.controller.ts` with a `GET /health` returning `{ status: 'ok' }` if absent)

**Checkpoint**: US3 complete — logs are safe, errors are tracked, IDs are correlated.

---

## Phase 6: Web Error Resilience & Security Headers (US4)

**Goal**: The web app never white-screens on render errors; all security headers are set including CSP in Report-Only mode.

**Independent Test**: Navigate to a route that throws during render → `error.tsx` boundary renders with a "Try again" button, not a white screen. Navigate to `/en/does-not-exist` → localized 404 page. Check response headers for `Strict-Transport-Security`, `X-Frame-Options`, `Content-Security-Policy-Report-Only`.

**Depends on**: T027–T028 (Sentry must be configured before wiring `captureException` in boundaries)

### Tests for US4 (REQUIRED — Constitution Principle V)

- [ ] T030 [US4] Create Cypress spec `apps/web/cypress/e2e/error-boundary.cy.ts`:
  - Visit a route that triggers an intentional error (use a test-mode query param or stub)
  - Assert the boundary renders with the "Try again" button
  - Assert the white-screen / raw error overlay is NOT visible
- [ ] T031 [P] [US4] Create Cypress spec `apps/web/cypress/e2e/not-found.cy.ts`:
  - Visit `/en/this-page-does-not-exist`
  - Assert the localized 404 page renders (heading visible, no JS error in console)

### Implementation for US4

- [ ] T032 [US4] Create `apps/web/src/app/global-error.tsx`: last-resort boundary component (must render its own `<html>` and `<body>`); use inline critical CSS as a documented exception (design tokens may not have loaded at this boundary level); call `Sentry.captureException(error)` in a `useEffect`; display a minimal Heartwood-branded error message
- [ ] T033 [US4] Create `apps/web/src/app/[locale]/error.tsx`: localized `"use client"` error boundary; import Heartwood tokens (available at this level); render an error card with a "Try again" button calling `reset()`; call `Sentry.captureException(error)` in a `useEffect`; include the localized `requestId` hint if available
- [ ] T034 [P] [US4] Create `apps/web/src/app/[locale]/(app)/error.tsx`: same pattern as T033 but scoped to the authenticated app shell, so a crash in the calendar or patient table does NOT unmount `SiteHeader`
- [ ] T035 [P] [US4] Create `apps/web/src/app/[locale]/not-found.tsx`: Heartwood-styled 404 page with a localized message and a "Go to dashboard" link
- [ ] T036 [P] [US4] Create `apps/web/src/app/[locale]/[...rest]/page.tsx`: catch-all route that calls Next.js `notFound()` so unknown URLs are intercepted by the localized `not-found.tsx` rather than the root 404
- [ ] T037 [US4] Add security headers in `apps/web/next.config.mjs` via the `headers()` async function:
  - `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload`
  - `X-Content-Type-Options: nosniff`
  - `Referrer-Policy: strict-origin-when-cross-origin`
  - `Permissions-Policy: camera=(), microphone=(), geolocation=()`
  - `X-Frame-Options: DENY`
  - `Content-Security-Policy-Report-Only`: `default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data: blob:; connect-src 'self' https://*.sentry.io; report-uri /api/csp-report` (Report-Only first per research.md R8 — flip to enforcing after a clean week of reports during 009-D)

**Checkpoint**: US4 complete — web app has error boundaries and security headers.

---

## Phase 7: Infra Hygiene & Compliance (US5)

**Goal**: Refresh-token table stays bounded; PHI download events are audited; supply-chain monitoring is active in CI.

**Independent Test**: Seed expired `RefreshToken` rows then trigger the cron → they are deleted; a row still within the 30-day window is NOT deleted. Hit the attachment download-URL endpoint → an `ATTACHMENT_DOWNLOAD` audit row is written. CI runs `pnpm audit --prod` and fails on high-severity findings.

**Depends on**: T001 (`@nestjs/schedule` installed), T007 (`ATTACHMENT_DOWNLOAD` enum exists)

### Tests for US5 (REQUIRED — Constitution Principle V)

- [ ] T038 [US5] Create Jest unit test `apps/api/src/maintenance/refresh-token-pruning.service.spec.ts`:
  - Mock Prisma; assert `deleteMany` is called with `{ where: { OR: [{ expiresAt: { lt: windowDate } }, { revokedAt: { lt: windowDate } }] } }`
  - Assert rows within the 30-day window are not touched
- [ ] T039 [P] [US5] Add Supertest assertion to `apps/api/src/patients/attachments.e2e-spec.ts`: requesting a download URL writes an `AuditAction.ATTACHMENT_DOWNLOAD` record scoped to the correct `clinicId`

### Implementation for US5

- [ ] T040 [US5] Register `ScheduleModule.forRoot()` in `apps/api/src/app.module.ts` (needed by both A7 cron and future 009-C reminder cron)
- [ ] T041 [US5] Create `apps/api/src/maintenance/refresh-token-pruning.service.ts`: NestJS `@Injectable()` using `@Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)` from `@nestjs/schedule`; delete `RefreshToken` rows where `expiresAt < now − 30d OR revokedAt < now − 30d`; log deletion count via pino
- [ ] T042 [US5] Create `apps/api/src/maintenance/maintenance.module.ts` and register `RefreshTokenPruningService`; import `MaintenanceModule` in `apps/api/src/app.module.ts`
- [ ] T043 [US5] Add `AuditService.recordAttachmentDownload()` call in the existing download-URL handler in `apps/api/src/patients/` (locate the existing `ATTACHMENT_VIEW` call as the pattern); use the `ATTACHMENT_DOWNLOAD` enum value added in T007
- [ ] T044 [P] [US5] Add CI security gates to `.github/workflows/ci.yml`: add a step running `pnpm audit --prod --audit-level=high` (non-blocking warn on first run — set `continue-on-error: true` initially and remove it after resolving any findings)
- [ ] T045 [P] [US5] Enable GitHub Dependabot: create `.github/dependabot.yml` with weekly grouped updates for `npm` (grouped by `dependencies` and `devDependencies` separately) and `github-actions`; enable GitHub secret scanning + push protection via repository settings (no code change — document in `docs/runbooks/security.md`)

**Checkpoint**: US5 complete — hygiene, audit trail, and supply-chain monitoring are active.

---

## Phase 8: Verification Gates

**Purpose**: Constitutional exit criteria — all three gates must pass in order before 009-A is considered complete.

- [ ] T046 Run TypeScript typecheck across the monorepo: `pnpm turbo run typecheck` — must exit 0 with zero errors
- [ ] T047 Run full API E2E test suite: `pnpm --filter api test:e2e` — all existing + all new Supertest specs green (throttler 429, lockout window, error envelope shape, cross-tenant SoapNote probe, redaction, requestId, pruning cron, attachment download audit)
- [ ] T048 [P] Run full web E2E test suite: `pnpm --filter web test:e2e` — all existing + all new Cypress specs green (error boundary, localized 404)
- [ ] T049 Run production build: `pnpm turbo run build` — must complete with no errors (this is the only gate that catches Next.js client-bundle violations, CSP wiring issues, and Sentry config errors)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (Setup)**: No dependencies — start immediately; T001–T003 can all run in parallel
- **Phase 2 (Foundational)**: Depends on Phase 1 completion — **BLOCKS Phases 3–7**; T004→T005→T006 must run sequentially (3-step migration); T007 [P] can run alongside T004
- **Phase 3 (US1 — API Security)**: Depends on Phase 2; T008–T009 [P] can start immediately; T010–T019 can run in parallel where file paths don't overlap
- **Phase 4 (US2 — SoapNote Isolation)**: Depends on Phase 2 (migration complete); can run in parallel with Phase 3
- **Phase 5 (US3 — Observability)**: Depends on T010 (`AllExceptionsFilter`) from Phase 3
- **Phase 6 (US4 — Web Errors & Headers)**: Depends on T027–T028 (Sentry) from Phase 5
- **Phase 7 (US5 — Hygiene)**: Depends on Phase 2 (T007 enum) and Phase 1 (T001 schedule dep); can run in parallel with Phases 3–4
- **Phase 8 (Gates)**: Depends on all prior phases

### Within Each Phase

- Tests MUST be written before or alongside implementation (not after)
- Schema migrations run in strict order (expand → backfill → contract)
- Foundation complete before user-story work begins
- AllExceptionsFilter (T010) before Sentry wiring (T027)
- Sentry (T027–T028) before error boundary Sentry calls (T032–T034)

### Parallel Opportunities

```
Phase 1:  T001 ‖ T002 ‖ T003
Phase 2:  T004 → T005 → T006  (sequential)
          T007  (parallel with T004)
Phase 3:  T008 ‖ T009 (tests)
          T010 → T011 → T012 (filter → register → throttler)
          T013 ‖ T016 ‖ T017  (different files)
          T014 → T015 (throttler guard → apply decorator)
          T018 ‖ T019         (main.ts vs web env.ts)
Phase 4:  T020 ‖ T021 ‖ T022 (after migration in Phase 2)
Phase 5:  T023 ‖ T024 (tests)
          T025 ‖ T026 → T027  (redact ‖ req-id → Sentry)
          T028 ‖ T029          (web Sentry ‖ health check)
Phase 6:  T030 ‖ T031 (tests)
          T032 → T033 (global-error → locale error)
          T034 ‖ T035 ‖ T036 ‖ T037
Phase 7:  T038 ‖ T039 (tests)
          T040 → T041 → T042 → T043 (schedule → service → module → audit call)
          T044 ‖ T045          (CI config files)
Phase 8:  T046 → T047 → T048 → T049 (typecheck first, then tests, then build)
```

---

## Implementation Strategy

### 009-A Sprint Order (single developer)

1. **Phase 1**: Install deps (T001–T003) — ~30 min
2. **Phase 2**: Schema migrations (T004–T007) — ~1 h; run `migrate dev` after each step
3. **Phase 3 (US1)**: Write tests first (T008–T009), then implement (T010–T019) — ~half day
4. **Phase 4 (US2)**: SoapNote isolation (T020–T022) — ~2 h
5. **Phase 5 (US3)**: Observability (T023–T029) — ~half day
6. **Phase 6 (US4)**: Error boundaries + headers (T030–T037) — ~half day
7. **Phase 7 (US5)**: Hygiene (T038–T045) — ~2 h
8. **Phase 8**: Run all three gates (T046–T049) — ~20 min

### Earliest Parallel Opportunities (if two developers)

- Developer A: Phase 3 (US1 — API security) after Phase 2 completes
- Developer B: Phase 4 (US2 — SoapNote) + Phase 7 (US5 — hygiene) in parallel with Developer A's US1 work
- Merge and converge before Phase 5 (observability depends on AllExceptionsFilter from Phase 3)

---

## Notes

- `[P]` tasks touch different files with no unresolved dependency — safe to parallelize
- `[USn]` label maps each task to its hardening story for traceability
- The SoapNote migration is 3 sequential steps by design (expand/backfill/contract) — never combine into one migration
- CSP ships as Report-Only in this phase; it flips to enforcing in 009-D after a clean report window (research.md R8)
- `@nestjs/schedule` is installed here (A7) and reused by 009-C reminder cron — no second install needed
- T029 (uptime monitoring) involves external service configuration; document it but it does not block the Phase 8 gates
- T045 (secret scanning) is a repository settings toggle, not a code change; document the action but it does not block Phase 8 gates
