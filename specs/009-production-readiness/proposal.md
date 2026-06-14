# Phase 009 — Production-Readiness & Launch Proposal

**Date**: 2026-06-12 · **Author**: Principal-engineer audit (Claude)
**Goal**: take ClinicManager from "feature-complete through M7.5-design" to **deployed, officially launched, and safe for real-world clinic use**.
**Inputs**: full codebase audit (`apps/api`, `apps/web`, `packages/*`), [master plan](../001-clinic-management-platform/plan.md), [constitution v1.2.0](../../.specify/memory/constitution.md), [ADR 0001](../../docs/adr/0001-cross-origin-session-architecture.md), existing [notifications contract](../001-clinic-management-platform/contracts/notifications.md).

---

## Executive summary

The codebase is in genuinely good shape where it matters most: refresh-token rotation **with family-wide reuse detection** is implemented correctly (`auth.service.ts`), cookies follow the ADR 0001 same-origin proxy model (`lax` + `secure`, no `domain`), the JWT secret has no insecure fallback (`getOrThrow`), CORS fails closed in production, the tenant Prisma extension auto-scopes six models, and the PHI attachment viewer (M6.1) shows real security maturity (60 s TTLs, audit-before-respond, blob-only viewing).

However, the application is **not yet production-ready**. The audit found:

- **Zero error boundaries** in the entire Next.js app — any thrown render/query error white-screens the SPA.
- **No rate limiting anywhere** — `@nestjs/throttler` is in the master plan's dependency list but was never installed or registered; `/auth/login` accepts unlimited attempts.
- A **permanent account-lockout DoS**: 5 failed logins lock an account forever, with no unlock path — an attacker who knows a clinic's email can lock the practitioner out of their own PHI indefinitely.
- **SOAP notes (the most sensitive PHI) are the only tenant model NOT covered by the automatic tenant guard** — isolation relies on hand-written per-query filters.
- No global exception filter, no log redaction (bearer tokens and cookies are logged verbatim by pino-http), Swagger exposed unconditionally in production, no graceful shutdown, no error tracking, no env validation beyond storage vars, and no security headers on the web app.
- The dashboard is still `<h1>Dashboard</h1>` — M8 was designed but never built — and `Patient` has **no `dateOfBirth` column**, so the Birthdays widget requires a migration.

This proposal is organized as four sub-phases, ordered by ROI. Sub-phase A (hardening) is the launch gate; B–D are the launch *differentiators*.

| Sub-phase | Theme | Maps to roadmap | Effort |
| --- | --- | --- | --- |
| **009-A** | Stability & security hardening (P0) | pulls M12 forward | ~1 week |
| **009-B** | Clinic Dashboard + live widgets (Action Items, Follow-ups, Birthdays) | M8 + extensions | ~1.5 weeks |
| **009-C** | Notifications: Twilio WhatsApp reminders + in-app notification center | M9 + extensions | ~1.5 weeks |
| **009-D** | Heartwood polish, app re-skin, launch checklist | M7.5 follow-ups + M12 | ~1 week |

---

## A. Production-Readiness & Infrastructure (P0 — launch blockers)

### A1. Next.js error boundaries & system pages — **Impact: High · Effort: S**

**Finding**: there is not a single `error.tsx`, `global-error.tsx`, `not-found.tsx`, or route-level `loading.tsx` under `apps/web/src/app/`. An uncaught exception in any client component (or a React Query `throwOnError`) produces the unstyled Next.js error overlay in dev and a **blank white screen in production**. Unknown URLs render the default Next 404.

**Why**: for a medical SaaS, a white screen mid-consultation is a trust-destroying failure. Error pages are also a brand surface — a Heartwood-styled "something went wrong, your data is safe" page converts a crash into a recoverable moment.

**How** (all standard App Router conventions, no new libraries):
- `apps/web/src/app/[locale]/error.tsx` — localized, Heartwood-styled boundary with a "Try again" (`reset()`) button; reports to Sentry (A4).
- `apps/web/src/app/global-error.tsx` — last-resort boundary (own `<html>`, inline-critical styling exception documented, since tokens.css may not have loaded).
- `apps/web/src/app/[locale]/not-found.tsx` + a catch-all `[...rest]/page.tsx` calling `notFound()` so 404s are localized.
- Per-route-group `error.tsx` under `(app)/` so a crash in the calendar never unmounts the `SiteHeader` shell.
- Pair with React Query: widgets keep their existing per-widget `isError` + retry pattern (per the M8 design); boundaries are the safety net, not the primary UX.

### A2. Global NestJS exception filter + standard error envelope — **Impact: High · Effort: S**

**Finding**: `main.ts` registers no exception filter. Unmapped `PrismaClientKnownRequestError`s surface as raw 500s with stack-derived messages; error shapes differ between Zod (nestjs-zod), Nest HTTP exceptions, and Prisma crashes, so the frontend cannot reliably parse errors (`translateAuthError.ts` already has to guess).

**How**:
- One `AllExceptionsFilter` (`APP_FILTER`): maps Prisma `P2002` → 409, `P2025` → 404, everything unknown → sanitized 500 (never leaks query/stack in production); logs the full error through pino with the request id.
- A shared Zod `apiErrorSchema` in `packages/shared` (`{ statusCode, error, message, requestId }`) consumed by `ApiError` on the web side — one error contract, typed end-to-end.

### A3. Rate limiting + fix the permanent-lockout DoS — **Impact: High · Effort: S**

**Finding**: `@nestjs/throttler` appears in the master plan's dependency list but is **absent from `package.json` and `app.module.ts`**. `/auth/login`, `/auth/signup`, and `/auth/refresh` are unthrottled. Worse, `auth.service.ts` sets `lockedAt` after 5 failures and **never clears it** (the reset on successful login is unreachable — the lock check precedes password verification). Anyone can permanently lock any practitioner out by submitting 5 wrong passwords. There is no admin surface to unlock (M11 not built).

**How**:
- Install `@nestjs/throttler`; register globally (e.g. 100 req/min default) with strict named buckets on auth routes (e.g. 5/min on `login`, 3/min on `signup`, 10/min on `refresh`). Skip throttling under `NODE_ENV=test`.
- Convert lockout to a **time-boxed window**: locked means `lockedAt > now − 15 min`; a successful login after expiry clears `lockedAt` + counter. No schema change needed. Add an E2E proving lock → wait/clear → login succeeds.
- Behind the Vercel proxy the client IP is in `x-forwarded-for` — set Express `trust proxy` and a custom throttler tracker so limits key on the real IP, not the proxy's.

### A4. Observability: Sentry + log redaction + request-id correlation — **Impact: High · Effort: M**

**Finding**: the API has structured pino logs but **no redaction** — pino-http logs `req.headers` including `authorization` (bearer access tokens) and `cookie` (refresh tokens) on every request, and login/signup request bodies are loggable. There is no error tracker on either app, no request-id correlation across the Vercel→Railway proxy hop, and no alerting.

**Why**: tokens in logs are a credential leak into the logging vendor; PHI in logs is a compliance problem; and with no Sentry, the first report of a production bug will be an angry phone call.

**How** (industry standard, minimal glue):
- **Sentry**: `@sentry/nextjs` (client + server + edge configs, source maps via the Vercel integration) and `@sentry/nestjs`. Wire `error.tsx`/`global-error.tsx` and the A2 exception filter to `captureException`. Scrub PII via Sentry's `beforeSend` + server-side data scrubbing defaults; never attach request bodies.
- **pino redaction**: `redact: { paths: ['req.headers.authorization', 'req.headers.cookie', 'res.headers["set-cookie"]', '*.password', '*.accessToken', '*.refreshToken'], censor: '[REDACTED]' }`.
- **Request id**: pino-http `genReqId` honors inbound `x-request-id`; Next.js rewrite path forwards one (Vercel already sets `x-vercel-id`); the A2 envelope returns `requestId` so a user-reported error is greppable in Railway logs and joinable in Sentry.
- **Uptime**: external monitor (UptimeRobot/Better Stack — pick one, both free-tier) on `GET /health` and the marketing homepage; alert to email.

### A5. Full environment validation (fail fast at boot/build) — **Impact: High · Effort: S**

**Finding**: `env.validation.ts` validates **only the six storage vars**. `JWT_ACCESS_SECRET`, `JWT_REFRESH_TTL_SECONDS`, `DATABASE_URL`, `FRONTEND_URL` are unvalidated (the JWT secret at least uses `getOrThrow`, but that throws on first request wiring, and nothing enforces secret strength). On the web side, a missing `API_PROXY_TARGET` silently falls back to `http://localhost:4000` — **in production this would 502 every API call** with no warning at build time.

**How**:
- Extend the API Zod env schema: `DATABASE_URL` (url), `JWT_ACCESS_SECRET` (`min(32)`), TTLs (`coerce.number().int().positive()`), `FRONTEND_URL` (optional url list), `NODE_ENV` enum. One schema, one boot-time failure with a readable issue list (pattern already exists — just widen it).
- Web: a small `apps/web/src/lib/env.ts` assertion imported by `next.config.mjs` — require `API_PROXY_TARGET` when `VERCEL_ENV=production`. Build fails loudly instead of shipping a dead proxy.

### A6. Production API posture: Swagger gating, graceful shutdown, compression — **Impact: Medium · Effort: S**

**Findings & fixes** (all in `main.ts`):
- Swagger UI + full schema are served at `/api/docs` **unconditionally** — free recon for attackers. Gate behind `NODE_ENV !== 'production'`.
- `app.enableShutdownHooks()` is never called — on Railway's SIGTERM during deploys, in-flight requests are killed and `PrismaService.onModuleDestroy` never runs. Enable it.
- Add `compression` middleware (Express standard) — JSON agenda/patient lists shrink ~80%.
- Verify `NODE_ENV=production` on Railway (this also gates the `TestUtilitiesModule` and cookie `secure` flag — three controls hang off one env var, worth an explicit launch-checklist line).

### A7. Refresh-token table hygiene — **Impact: Medium · Effort: S**

**Finding**: every refresh rotates a new `RefreshToken` row; revoked/expired rows are never deleted. Unbounded growth, and the reuse-detection query scans them forever.

**How**: install `@nestjs/schedule` (needed for 009-C anyway); daily cron deletes rows where `expiresAt < now − 30d` or `revokedAt < now − 30d`. Keep the window so reuse detection retains recent forensic value.

### A8. React Query production tuning — **Impact: Medium · Effort: S**

**Finding**: `QueryProvider.tsx` is sound (global 401 handling is well done) but `retry: 1` retries **all** failures including 4xx — a 403/404 fires twice; mutations have no standard error surface (each component hand-rolls or silently swallows).

**How**:
- `retry: (count, error) => !(error instanceof ApiError && error.status >= 400 && error.status < 500) && count < 2`.
- Adopt **per-domain query-key factories** (the established TkDodo pattern) in each `features/*/api/` file — keys are already mostly structured; formalize so invalidation is typo-proof.
- Standardize mutation feedback through the D2 toast primitive (one `onError` → toast translation path, reusing the `translateAuthError` pattern generalized to `translateApiError`).
- Keep `staleTime: 30s` default; raise to 5 min for near-static data (treatment types, current user).

### A9. Web security headers — **Impact: Medium · Effort: S**

**Finding**: `next.config.mjs` sets no headers. The API has helmet, but the **web app** (the origin users actually visit, and the one that holds the auth cookies) ships no CSP, HSTS, or frame protection.

**How**: `headers()` in `next.config.mjs`: `Strict-Transport-Security` (with preload), `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` (camera/mic/geo off), `X-Frame-Options: DENY`, and a Content-Security-Policy in **Report-Only first** (Next inline runtime + `next/font` need `'self'` + minimal allowances; flip to enforcing after a clean report window). All static config, zero runtime cost.

---

## B. Security (beyond A-items)

### B1. Close the SOAP-note tenant-isolation gap — **Impact: High · Effort: M**

**Finding**: `SoapNote` is the **only domain model without a `clinicId` column** and is **not in `TENANT_MODELS`** (`tenant-prisma.ts`), so the automatic tenant guard never touches it. Isolation depends on hand-written `patient: { clinicId }` filters in `soap-note.service.ts`. They are currently correct — but this is exactly the "per-endpoint diligence" the constitution's Principle VI exists to eliminate, on the most sensitive PHI in the system. Any future query (a dashboard widget, an export, the 009-B Action Items widget joining SoapNote!) that forgets the nested filter is a silent cross-tenant PHI leak.

**How**: migration adds `clinicId` (nullable → backfill from `patient.clinicId` → `NOT NULL` + index, the standard 3-step expand/backfill/contract); add `SoapNote` to `TENANT_MODELS`; keep the existing nested filters as defense-in-depth; extend the Supertest cross-tenant probe.

### B2. Audit-log coverage for downloads — **Impact: Medium · Effort: S**

**Finding**: `AuditAction` has only `ATTACHMENT_VIEW`; the schema's own comment plans `ATTACHMENT_DOWNLOAD`. Downloads (300 s URLs) are currently the *unlogged* PHI egress path while views (60 s) are logged — backwards relative to risk.

**How**: add the enum value + `AuditService.recordAttachmentDownload()` call in the existing download-url endpoint. Same pattern as M6.1, one migration, ~half a day with tests.

### B3. Supply-chain & CI security gates — **Impact: Medium · Effort: S**

**How**: add to CI — `pnpm audit --prod --audit-level=high` (non-blocking warn at first), GitHub Dependabot (weekly, grouped), and GitHub secret scanning + push protection (org toggle). Zero code, an afternoon of config.

### B4. Localize & verify cookie clearing on logout — **Impact: Low · Effort: S**

**Finding**: `res.clearCookie(REFRESH_COOKIE)` is called without the options object; Express matches clearing by `path`/`domain` — defaults align today, but pass `cookieOptions(secure)` explicitly so a future option change can't silently break logout. Pure robustness fix.

---

## C. Missing Features (MVP+) — the launch differentiators

### C1. Clinic Dashboard — implement M8 + the three "Soon" widgets — **Impact: High · Effort: L**

**Finding**: `/dashboard/page.tsx` still renders `<h1>Dashboard</h1>`. The M8 design (metrics, agenda, quick actions, activity feed — fully specified in the master plan with contracts in `contracts/dashboard.md`) was never implemented. The Action Items / Follow-ups / Birthdays widgets exist nowhere in code and need net-new design — and **Birthdays is blocked on a schema gap: `Patient` has no `dateOfBirth`**.

**How**:
1. **Build M8 exactly as already designed** (don't re-design what's specced): `DashboardModule` with `/dashboard/metrics`, `/dashboard/agenda`, `/dashboard/activity`; pure helpers in `packages/utils/src/dashboard/`; per-widget React Query + skeletons; Heartwood tokens + `FadeInOnScroll`.
2. **Action Items widget** — `GET /dashboard/action-items`, a server-computed list of three queries (no new tables):
   - appointments in the next 24 h still `SCHEDULED` (unconfirmed),
   - `COMPLETED` appointments from the last 7 days with no `soapNote` (documentation debt — depends on B1's `clinicId` for a safe join),
   - (after 009-C) reminders in `FAILED` state.
3. **Follow-ups widget** — `GET /dashboard/follow-ups`: patients whose most recent appointment was `COMPLETED` more than N weeks ago (default 4, per-clinic config later) with **no future appointment** — the classic "re-book" revenue driver for solo practitioners. One SQL query with a `NOT EXISTS`, pure date math in `packages/utils`.
4. **Birthdays widget** — migration `Patient.dateOfBirth DateTime? @db.Date` (optional field, added to `patientSchema` + `PatientForm`); `GET /dashboard/birthdays?days=7` using a timezone-correct month/day window helper (edge cases: Feb 29, year wrap — Jest-tested in `packages/utils`). Pairs naturally with C3 (send a WhatsApp greeting → future).
   All endpoints: `TenantContext`-scoped, Zod contracts in `packages/shared`, Supertest five-assertion suites, Cypress dashboard flow. Full data model in [data-model.md](./data-model.md), contracts in [contracts/dashboard-widgets.md](./contracts/dashboard-widgets.md).

### C2. In-app notification center — **Impact: High · Effort: M**

**Why**: the practitioner currently discovers nothing proactively — no "tomorrow's first appointment is unconfirmed", no "reminder delivery failed". An in-app feed is the foundation the WhatsApp pipeline (C3) reports into, and it covers system alerts (e.g. "your Twilio number needs re-verification") without email infrastructure.

**How** (deliberately boring, 2026-standard for this scale):
- **Model**: `Notification` (`clinicId`, `userId`, `type` enum, `payload Json`, `readAt`, `createdAt`; indexed `[userId, readAt, createdAt]`). Tenant-scoped via the extension.
- **Producers**: the reminder cron (C3) and an action-items daily digest job write rows through a small `NotificationsService.emit()`. No event-bus abstraction yet — direct service calls (constitution: no premature abstraction).
- **API**: `GET /notifications?unreadOnly&cursor`, `PATCH /notifications/:id/read`, `POST /notifications/read-all`.
- **UI**: bell + unread badge in `SiteHeader` (authenticated only), popover list (native popover/dialog pattern like existing modals), localized strings.
- **Delivery**: **React Query polling, `refetchInterval: 60_000`** on the unread-count query. Explicitly NOT WebSockets/SSE in v1 — a solo-practitioner SaaS does not need realtime push infra on Railway + Vercel proxy (SSE through Next rewrites is also flaky); polling is invisible at this scale and removable later. Decision recorded in [research.md](./research.md).

### C3. WhatsApp appointment reminders via Twilio — **Impact: High · Effort: L**

**Why**: no-shows are the #1 revenue leak for solo clinics; this is the marketing site's headline promise (FR-024–FR-029) and is already contract-designed. Using **Twilio's WhatsApp Business API** keeps Meta at arm's length: Twilio acts as the BSP, sender registration and template approval happen inside the Twilio console, and dev/test runs against the Twilio WhatsApp Sandbox with zero Meta paperwork. (One-time reality check: Twilio still routes a lightweight Meta business verification for production senders — it's console clicks, not API integration; budget calendar days, not engineering days. Recorded in research.md.)

**How** (implements the existing [M9 contract](../001-clinic-management-platform/contracts/notifications.md), plus operational hardening):
- **Schema** (one migration): `Appointment.reminderState` (`PENDING|SENT|FAILED|SKIPPED`, default `PENDING`) + `reminderSentAt`; `ClinicNotificationConfig` (per-clinic toggle, provider, send-hour, Twilio sender id); `WebhookEvent` (provider message id **unique** → idempotency); `Patient.whatsappOptOut Boolean @default(false)` (consent is non-negotiable for a medical sender).
- **Architecture** (as contracted): `NotificationService` (orchestration, pattern matching for `1/yes/confirm/כן/אישור` via the existing `confirmPattern` util) → `INotificationProvider` ← `TwilioWhatsAppProvider` (dumb pipe, official `twilio` SDK) + `FakeNotificationProvider` (tests). Hebrew/English message template chosen by clinic locale; body text from approved **Twilio Content Templates** (required for business-initiated WhatsApp).
- **Scheduling**: `@nestjs/schedule` hourly cron → select appointments starting in 24–25 h with `reminderState = PENDING` and clinic send-window matching clinic-local time (`date-fns-tz`, already shipped). Per-message try/catch; max 3 attempts then `FAILED` + C2 notification to the practitioner. **Idempotency by state transition** (`PENDING→SENT` claimed with an `updateMany` guard) so two API instances can't double-send.
- **Inbound webhook**: `POST /webhooks/notifications/twilio` — `@Public()`, **`X-Twilio-Signature` HMAC validation via the Twilio SDK helper before any processing** (403 + persist nothing on failure), throttled, idempotent on provider message id, always 200 after persist. Points at the **Railway origin directly** (server-to-server; the Vercel proxy is for browser cookies only — keep it out of the webhook path).
- **Status callbacks**: Twilio delivery-status webhooks update `WebhookEvent` → surface `FAILED` deliveries in Action Items. 
- **Test plan**: contract's four E2E edges (single-send, inbound idempotency, signature rejection, confirm transition) + `POST /test/notifications/run-reminders` test-only trigger + Cypress flow asserting the calendar flips to `CONFIRMED`.

---

## D. UI/UX Polish (Heartwood)

### D1. Re-skin the authenticated app to Heartwood — **Impact: High · Effort: L**

**Finding**: M7.5 deliberately scoped Heartwood (bone/ink/clay/teal, Newsreader/Geist, `--radius-xl`, `FadeInOnScroll`) to the marketing surface + header only. The calendar, patient table, SOAP forms, and modals still wear the M2 pastel/blue palette — there is a **visible visual seam the moment a user logs in**, which reads as unfinished. The master plan itself flags this as the first out-of-scope follow-up.

**How**: token-swap-first strategy — most surfaces reference semantic tokens already, so re-pointing `--color-*` aliases + a focused pass per feature module (calendar event blocks + FullCalendar CSS variable overrides, patient table, modals, forms) gets 80% of the effect without component rewrites. Dashboard (C1) is built Heartwood-native from day one, so D1 only back-fills M2–M6.1 surfaces. Verify against the existing `design-tokens.cy.ts` + retargeted feature specs; Lighthouse must hold ≥ 90.

### D2. Feedback primitives: toasts, empty states, confirm dialogs — **Impact: Medium · Effort: M**

**Finding**: mutations resolve silently (no success feedback); destructive actions (delete patient/appointment) rely on per-component patterns; empty states are plain text.

**How** (constitution-compliant — CSS Modules, no toast library):
- One `ToastProvider` + `useToast()` (context + portal, one component per file, `aria-live="polite"`, auto-dismiss, RTL-aware logical positioning) — wired as the standard React Query `onError`/`onSuccess` surface (A8).
- One `ConfirmDialog` on the existing native `<dialog>` pattern, replacing ad-hoc confirms.
- Empty-state pattern (icon + headline + CTA) applied to patients list, agenda, activity, notifications — each a small per-feature component consuming shared CSS.

### D3. Detail polish sweep — **Impact: Medium · Effort: S–M**

- **Localized seed data**: signup creates default treatment types in **English** regardless of clinic locale (`auth.service.ts`) — a Hebrew practitioner's first calendar visit shows "General consultation". Seed from a locale-keyed constant.
- **`loading.tsx` route skeletons** for `(app)` routes so navigation never flashes blank (pairs with A1).
- **Focus & keyboard audit**: visible `:focus-visible` rings on Heartwood tokens; wire the decorative ⌘K search pill to actually open `GlobalPatientSearch` (the M7.5 plan explicitly deferred this).
- **`prefers-reduced-motion`** already handled by `FadeInOnScroll` — extend the audit to modal/drawer transitions.
- **Mobile pass** on calendar drag/drop and patient table overflow (logical-properties RTL rules already in place).

---

## ROI priority matrix

| # | Item | Impact | Effort | Priority |
| --- | --- | --- | --- | --- |
| A3 | Throttling + lockout-DoS fix | High | S | **P0** |
| A1 | Error boundaries & system pages | High | S | **P0** |
| A2 | Global exception filter + error envelope | High | S | **P0** |
| A5 | Full env validation (API + web proxy target) | High | S | **P0** |
| A4 | Sentry + log redaction + request ids | High | M | **P0** |
| B1 | SoapNote `clinicId` + auto tenant scoping | High | M | **P0** |
| A6 | Swagger gating, shutdown hooks, compression | Med | S | **P0** |
| A9 | Web security headers (CSP report-only first) | Med | S | **P0** |
| A7 | Refresh-token pruning cron | Med | S | P1 |
| A8 | React Query retry/key/mutation standards | Med | S | P1 |
| B2 | Audit log for downloads | Med | S | P1 |
| B3 | CI security gates (audit, Dependabot) | Med | S | P1 |
| B4 | Explicit clearCookie options | Low | S | P1 |
| C1 | Dashboard M8 + Action Items/Follow-ups/Birthdays | High | L | **P1** |
| C3 | Twilio WhatsApp reminders | High | L | **P1** |
| C2 | In-app notification center | High | M | **P1** |
| D1 | Heartwood app re-skin | High | L | P2 |
| D2 | Toast / confirm / empty-state primitives | Med | M | P2 (D2 toast ships with A8) |
| D3 | Polish sweep (localized seeds, loading.tsx, focus, ⌘K) | Med | S–M | P2 |

## Recommended execution order

1. **009-A (P0 rows)** — one hardening sprint; nothing else ships to production before this lands. Includes B1 (it's a migration — do it before C1 widgets join on SoapNote).
2. **009-B = C1 (+ A7/A8/B2 ride along)** — dashboard becomes real; D2's toast primitive lands here as the mutation-feedback standard.
3. **009-C = C3 + C2** — schedule infra (`@nestjs/schedule`) from A7 is already in; Twilio sender registration started **in parallel during 009-A** (calendar lead time).
4. **009-D** — re-skin + polish + the launch checklist below; final Lighthouse + full gate run.

Each sub-phase ends with the constitutional gates: `pnpm turbo run typecheck` → full test suites → `pnpm turbo run build`.

## Launch checklist (009-D exit criteria)

- [ ] Railway: `NODE_ENV=production`, validated env set (A5 list), `JWT_ACCESS_SECRET` rotated ≥ 32 chars, Twilio credentials scoped to a subaccount.
- [ ] Vercel: `API_PROXY_TARGET` → Railway URL; production + preview env separation; Sentry source maps uploading.
- [ ] Neon: point-in-time recovery enabled; backup restore **tested once**; `prisma migrate deploy` step in the deploy pipeline (never `migrate dev`).
- [ ] R2: bucket CORS allows only the production web origin for PUT; lifecycle rule for orphaned uploads.
- [ ] Twilio: production WhatsApp sender approved; content templates (he + en) approved; webhook URL set to Railway origin; signature validation verified in prod.
- [ ] Monitoring: uptime checks green for 72 h; Sentry alert rules (new issue, error-rate spike) → email; Railway/Vercel log retention confirmed.
- [ ] CSP flipped from Report-Only to enforcing after a clean week.
- [ ] Full E2E suites green; Lighthouse ≥ 90 ×4 on `/` and `/en`; cross-tenant probes green including SoapNote.
- [ ] Legal/marketing pages reachable (privacy policy — required for WhatsApp sender approval).
