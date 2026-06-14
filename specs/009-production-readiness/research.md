# Phase 009 — Research & Technical Decisions

Consolidated Phase-0 decisions for the production-readiness phase. Each entry: Decision / Rationale / Alternatives considered. All choices respect the constitution v1.2.0 (CSS Modules only, no `any`, React-Query-only dashboard data, pure logic in `packages/utils`).

## R1. Error tracking — Sentry

- **Decision**: `@sentry/nextjs` (apps/web) + `@sentry/nestjs` (apps/api), PII scrubbing on, no request bodies, source maps via Vercel integration.
- **Rationale**: the de-facto standard for this stack; first-class App Router (`error.tsx`/`global-error.tsx` hooks) and NestJS integrations; free tier covers a solo-practitioner SaaS at launch volume; server-side scrubbing matters for PHI.
- **Alternatives**: Rollbar/Bugsnag (smaller ecosystems, no advantage); self-hosted GlitchTip (operational burden contradicts "economical launch"); "just logs" (no aggregation, no alerting, rejected).

## R2. Rate limiting — @nestjs/throttler

- **Decision**: `@nestjs/throttler` global guard + strict named buckets on auth endpoints; custom tracker reading `x-forwarded-for` behind the proxy; disabled in `NODE_ENV=test`.
- **Rationale**: already mandated by the master plan's dependency list (was simply never installed); in-memory storage is sufficient for a single Railway instance — no Redis until horizontal scaling is real.
- **Alternatives**: Redis-backed limiter (premature infra); Vercel WAF/middleware limiting (web-origin only — wouldn't protect direct API access); express-rate-limit (less idiomatic in Nest, no guard integration).

## R3. Account lockout — time-boxed window, no schema change

- **Decision**: locked ⇔ `lockedAt > now − 15 min`; counter+lock cleared on successful login after expiry.
- **Rationale**: fixes the permanent-lockout DoS without migrations or an admin unlock surface (M11 doesn't exist yet); 5 attempts / 15 min combined with R2 throttling is standard brute-force posture.
- **Alternatives**: CAPTCHA (UX cost, third-party script vs CSP, overkill at this scale); email unlock flow (no email infra exists); permanent lock + admin unlock (depends on unbuilt M11).

## R4. In-app notification delivery — React Query polling, not WebSockets/SSE

- **Decision**: unread-count query with `refetchInterval: 60_000`; list fetched on popover open. No realtime transport in v1.
- **Rationale**: solo-practitioner tenancy means single-digit concurrent users per clinic; 1 poll/min is invisible at this scale; WebSockets through the Vercel→Railway rewrite proxy is unsupported and SSE through Next rewrites is unreliable (buffering); polling is trivially replaceable later. Constitution III (no over-engineering) is decisive here.
- **Alternatives**: SSE direct-to-Railway (breaks the same-origin cookie model of ADR 0001); WebSocket gateway (`@nestjs/websockets`) (new infra + proxy bypass + auth complexity for zero perceived benefit); web push (permission UX burden, deferred).

## R5. WhatsApp transport — Twilio as BSP (explicitly not Meta Cloud API)

- **Decision**: official `twilio` Node SDK behind `INotificationProvider`; Twilio Content Templates for business-initiated messages (he + en variants); Twilio WhatsApp Sandbox for dev/test; `X-Twilio-Signature` validation via the SDK's `validateRequest` helper; delivery-status callbacks consumed.
- **Rationale**: matches the user constraint (avoid Meta's direct API bureaucracy) and the pre-existing M9 contract (`contracts/notifications.md`), which already names `TwilioWhatsAppProvider`. Twilio absorbs the BSP relationship, hosting, and template submission workflow. Caveat recorded: production WhatsApp senders still pass a one-time Meta business verification routed through the Twilio console — calendar lead time only, zero engineering; start it during 009-A.
- **Alternatives**: Meta WhatsApp Cloud API direct (cheapest per message but full Meta app review + webhook infra + token lifecycle — exactly the bureaucracy to avoid); MessageBird/Vonage (viable BSPs, but Twilio is contract-specified and best-documented); SMS fallback (out of scope v1; the provider interface keeps the door open).

## R6. Reminder scheduling — @nestjs/schedule cron, idempotent state claim

- **Decision**: hourly `@nestjs/schedule` cron; window selection (24–25 h ahead, clinic-local via `date-fns-tz`) in a pure `packages/utils` helper; send-claim via `updateMany({ where: { id, reminderState: 'PENDING' }, data: { reminderState: 'SENT' } })` so concurrent instances can't double-send; max 3 attempts → `FAILED`.
- **Rationale**: `@nestjs/schedule` is already in the master plan's dependency list; a single Railway instance needs no distributed scheduler; the optimistic state-claim makes the job safe if that ever changes.
- **Alternatives**: BullMQ + Redis (real queue semantics, but new infra and operational surface — revisit when multi-instance); Railway cron hitting an endpoint (splits logic out of the app, weaker testability than the contract's `POST /test/notifications/run-reminders` pattern); pg-boss (adds a queue schema; same conclusion as BullMQ).

## R7. Toast/feedback — in-house primitive, no library

- **Decision**: `ToastProvider` + `useToast()` via React context + portal; CSS Modules; `aria-live="polite"`; logical-property positioning for RTL.
- **Rationale**: constitution forbids non-CSS-Modules styling; popular options (sonner, react-hot-toast) inject their own styles. The needed surface (success/error, auto-dismiss, stack) is ~150 lines.
- **Alternatives**: sonner/react-hot-toast (styling-system violation); native `popover` attribute alone (no stacking/queue semantics).

## R8. CSP rollout — Report-Only first

- **Decision**: ship `Content-Security-Policy-Report-Only` with a strict policy (`default-src 'self'`; fonts/styles per `next/font` self-hosting; `connect-src 'self' https://*.sentry.io`), collect a week of reports (Sentry CSP endpoint), then enforce.
- **Rationale**: Next.js inline bootstrapping and dev/prod differences make blind-enforced CSP the classic self-inflicted outage; report-only is the industry-standard rollout.
- **Alternatives**: nonce-based strict CSP via middleware (gold standard but forces `dynamic` rendering on currently-static marketing pages — measurable SEO/perf cost for marginal gain at launch); no CSP (rejected).

## R9. Birthdays data — `dateOfBirth DATE`, optional

- **Decision**: `Patient.dateOfBirth DateTime? @db.Date`, optional in `patientSchema` and `PatientForm`; month/day window matching (Feb-29 → Feb-28 in non-leap years, year-wrap windows) as a pure, Jest-tested helper.
- **Rationale**: `@db.Date` avoids timezone drift on a calendar-date concept; optional field means zero friction on existing records; the helper edge cases are exactly the `packages/utils` testing mandate.
- **Alternatives**: storing day/month ints (loses age display and future clinical value); required field (migration pain, form friction).

## R10. Tenant-guard coverage for SoapNote — add clinicId (expand/backfill/contract)

- **Decision**: 3-step migration (nullable column → backfill from `patient.clinicId` → `NOT NULL` + `@@index([clinicId, createdAt])`); add `SoapNote` to `TENANT_MODELS`; retain existing nested filters as defense-in-depth.
- **Rationale**: Principle VI's whole point is that isolation must not depend on per-query diligence; SoapNote is the highest-sensitivity model and the only uncovered one; 009-B's Action Items widget would otherwise add new hand-written joins on it.
- **Alternatives**: keep manual filtering + lint rule (still diligence-based); Postgres RLS (the strongest guarantee, but a different enforcement architecture than the established Prisma-extension pattern — a post-launch consideration, not a launch blocker).

## R11. Request-id correlation

- **Decision**: pino-http `genReqId` honors inbound `x-request-id`/`x-vercel-id`; A2's error envelope echoes `requestId`; Sentry tags it.
- **Rationale**: the Vercel→Railway proxy hop otherwise makes a user-reported error nearly impossible to join across log systems.
- **Alternatives**: OpenTelemetry tracing (the "right" long-term answer; too much apparatus for launch — ids get 90% of the debugging value).
