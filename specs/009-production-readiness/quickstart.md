# Phase 009 — Quickstart & Verification

Per-sub-phase verification walkthroughs. Prereqs: `pnpm install`, `docker compose up -d` (Postgres + MinIO), `pnpm --filter @clinic/db prisma migrate dev`.

## 009-A (Hardening) — verify

1. **Error boundaries**: `pnpm turbo run dev` → visit a bogus route (`/he/nope`) → localized Heartwood 404. Throw inside a widget (temp) → route-level error page with working "Try again"; header stays mounted.
2. **Exception filter**: `curl -X POST localhost:4000/patients -H 'Authorization: Bearer <token>' -d '{"phoneE164":"dup"}'` on a duplicate → `409` with `{ statusCode, error, message, requestId }`; no stack/query text in the body.
3. **Throttling**: 6 rapid `POST /auth/login` with a wrong password → 6th returns `429`. After 5 failures, wait >15 min (or shift `lockedAt` in DB) → correct password logs in and clears the counter.
4. **Redaction**: hit any authed endpoint → API log line shows `authorization: "[REDACTED]"`, `cookie: "[REDACTED]"`.
5. **Env validation**: boot the API with `JWT_ACCESS_SECRET=short` → process exits with a readable Zod issue list. Web: `VERCEL_ENV=production pnpm --filter web build` without `API_PROXY_TARGET` → build fails.
6. **Swagger gate**: `NODE_ENV=production` boot → `GET /api/docs` is 404; dev boot → docs served.
7. **SoapNote tenancy**: run the API E2E suite — the new cross-tenant SOAP probe passes; `tenant-prisma.ts` lists `SoapNote`.
8. **Headers**: `curl -I localhost:3000` → HSTS, nosniff, Referrer-Policy, Permissions-Policy, CSP-Report-Only present.

## 009-B (Dashboard) — verify

1. Log in → `/dashboard` renders metrics, agenda, quick actions, activity, Action Items, Follow-ups, Birthdays — each with its own skeleton (throttle network to observe) and inline retry on simulated failure.
2. Add a patient with `dateOfBirth` ≤7 days ahead (month/day) → appears in Birthdays with correct `turningAge`.
3. Complete an appointment without a SOAP note → appears under Action Items (`missing_soap_note`).
4. Seed clinic B with distinct data → log in as B → no clinic-A names/counts anywhere (Cypress `dashboard-tenant-isolation`).
5. Gates: `pnpm turbo run typecheck` → `pnpm --filter api test:e2e` → `pnpm --filter web test:e2e` → `pnpm turbo run build`.

## 009-C (Notifications) — verify

1. Enable reminders for the clinic (config row), create an appointment ~24.5 h out, then `POST /test/notifications/run-reminders` (test env) → `FakeNotificationProvider` records exactly one message; `reminderState=SENT`; re-run → no duplicate.
2. Post a Twilio-shaped inbound webhook with a valid signature and body `"כן"` → appointment flips to `CONFIRMED`; repost same `MessageSid` → 200 no-op. Invalid signature → `403`, nothing persisted.
3. Opt a patient out (`whatsappOptOut`) → cron marks `SKIPPED`.
4. Force a provider failure ×3 → `FAILED` + bell shows a `reminder_failed` notification; mark-read works; unread badge polls away within 60 s.
5. **Manual sandbox check**: join the Twilio WhatsApp Sandbox from a personal phone, point `TWILIO_*` envs at it, trigger a real send, reply "1", watch the calendar update.

## 009-D (Launch) — verify

1. Authenticated surfaces render Heartwood tokens (spot-check calendar event blocks, patient table, modals); `design-tokens.cy.ts` green.
2. Hebrew signup → default treatment types are Hebrew.
3. Lighthouse `/` and `/en` ≥ 90 ×4.
4. Work through the launch checklist in [proposal.md](./proposal.md#launch-checklist-009-d-exit-criteria) — every box checked before the DNS flip.
