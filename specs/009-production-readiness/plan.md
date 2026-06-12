# Implementation Plan: Production-Readiness & Launch (Phase 009)

**Branch**: `claude/xenodochial-tu-b59e58` | **Date**: 2026-06-12 | **Proposal**: [proposal.md](./proposal.md)

**Input**: Principal-engineer audit of the full codebase + the user brief for the "Production-Ready Polish and Enhancement" phase. This phase pulls forward and extends roadmap milestones **M8 (Dashboard)**, **M9 (Notifications)**, and parts of **M12 (Hardening & Launch Prep)** from the [master plan](../001-clinic-management-platform/plan.md), plus net-new widget scope (Action Items, Follow-ups, Birthdays) and an in-app notification center. The main `specs/001-clinic-management-platform/plan.md` is **not modified** by this phase.

## Summary

Four ROI-ordered sub-phases take the app from feature-complete-through-M7.5 to launched:

- **009-A — Hardening (launch gate)**: error boundaries + global exception filter + standard error envelope; `@nestjs/throttler` + time-boxed lockout (fixes a permanent-lockout DoS); Sentry + pino redaction + request-id correlation; full env validation (API + web proxy target); Swagger gating, graceful shutdown, compression; web security headers (CSP report-only → enforce); `SoapNote.clinicId` migration closing the tenant-guard gap; refresh-token pruning cron; download audit logging; CI security gates.
- **009-B — Dashboard**: implement M8 exactly as already designed (metrics/agenda/activity per existing contracts) + three new widgets (Action Items, Follow-ups, Birthdays — the latter adds `Patient.dateOfBirth`). Toast primitive lands here as the standard mutation-feedback surface.
- **009-C — Notifications**: Twilio WhatsApp reminder pipeline per the existing M9 contract (cron, `INotificationProvider`/`TwilioWhatsAppProvider`, signed inbound webhook, idempotent state machine, consent flag) + in-app notification center (model, endpoints, header bell, 60 s polling).
- **009-D — Polish & launch**: Heartwood re-skin of authenticated surfaces, empty states/confirm dialogs, localized seed data, `loading.tsx` skeletons, focus/⌘K wiring, and the launch checklist (env matrix, backups, Twilio sender approval, monitoring, CSP enforcement).

Full findings, value propositions, and the ROI matrix: [proposal.md](./proposal.md). Decisions: [research.md](./research.md). Schema: [data-model.md](./data-model.md). New endpoint contracts: [contracts/dashboard-widgets.md](./contracts/dashboard-widgets.md); the WhatsApp/webhook contract remains [001/contracts/notifications.md](../001-clinic-management-platform/contracts/notifications.md).

## Technical Context

**Language/Version**: TypeScript (strict) on Node 20 LTS — unchanged.

**New dependencies** (the only additions; everything else reuses the existing stack):

- `@nestjs/throttler` (apps/api) — rate limiting (already mandated by the master plan, never installed)
- `@nestjs/schedule` (apps/api) — reminder + retention crons (already in the master plan dep list)
- `twilio` (apps/api) — WhatsApp transport behind `INotificationProvider`
- `@sentry/nextjs` (apps/web) + `@sentry/nestjs` (apps/api) — error tracking
- `compression` (apps/api) — response compression

**Storage**: PostgreSQL via Prisma — additive migrations only (see data-model.md): `Patient.dateOfBirth` + `whatsappOptOut`, `Appointment.reminderState/reminderSentAt/reminderAttempts`, `SoapNote.clinicId` (expand/backfill/contract), new `Notification`, `ClinicNotificationConfig`, `WebhookEvent`, `AuditAction.ATTACHMENT_DOWNLOAD`.

**Testing**: unchanged three layers. Notable new obligations: cross-tenant probes for every new endpoint; reminder-pipeline E2E via `FakeNotificationProvider` + `POST /test/notifications/run-reminders`; lockout-window E2E; throttler 429 E2E; Cypress flows for dashboard widgets, notification bell, and error boundaries.

**Performance Goals**: Lighthouse ≥ 90 ×4 held on `/` and `/en` after the re-skin; dashboard endpoints single-query-per-widget (no N+1); polling ≤ 1 req/min/user.

**Constraints**: constitution v1.2.0 unchanged — CSS Modules only (toast/confirm primitives are in-house), React-Query-only dashboard data, pure logic in `packages/utils`, no `any`/casts, one component per file.

**NEEDS CLARIFICATION**: none — all decisions resolved in research.md (R1–R11).

## Constitution Check

Constitution v1.2.0 — evaluated against this phase's design:

| Principle | Status | Phase-009 notes |
| --- | --- | --- |
| I. Direct, Complete Code Output | ✅ PASS | Process principle. |
| II. Separation of Concerns (NON-NEGOTIABLE) | ✅ PASS | New pure helpers in `packages/utils`: `dashboard/buildActionItems`, `dashboard/birthdayWindow`, `dashboard/followUpWindow`, `notifications/reminderWindow`; confirm-pattern matching reuses the existing `appointment/confirmPattern` util. Twilio SDK calls live only in `TwilioWhatsAppProvider`; controllers stay routing-only; the exception filter and throttler are framework cross-cutting concerns, not business logic. |
| III. SOLID & Simplicity | ✅ PASS | Provider adapter (`INotificationProvider`) was already contract-mandated — no new abstraction invented. Deliberate simplicity calls recorded in research.md: polling over WebSockets (R4), in-memory throttler over Redis (R2), cron over BullMQ (R6), in-house toast over a library (R7). |
| IV. Type Safety (NON-NEGOTIABLE) | ✅ PASS | New Zod schemas (`notification.ts`, dashboard widget responses, `apiErrorSchema`) with `z.infer` DTOs; `Notification.payload` read through a discriminated union, never cast; Twilio webhook body validated by Zod before processing; env schemas widened (A5). |
| V. Test-Backed Delivery (NON-NEGOTIABLE) | ✅ PASS | Every new endpoint ships Supertest E2E (Auth / Tenant Isolation / Validation / Happy Path); new utils ship Jest edge-case suites (Feb-29, year-wrap, DST in reminder windows); Cypress covers dashboard, bell, error-boundary, and reminder-confirm flows. |
| VI. Multi-Tenant Isolation | ✅ PASS | **Strengthened**: `SoapNote` joins the automatic tenant guard (B1); `Notification` and `ClinicNotificationConfig` are tenant-scoped from day one; `WebhookEvent` is pre-tenant by nature and gated by Twilio signature verification instead; cross-tenant probes mandated for all new reads. |
| VII. Component & Styling Discipline | ✅ PASS | All new UI (widgets, bell/popover, toasts, error pages) are one-component-per-file Client Components with co-located CSS Modules under the `(app)` tree; dashboard data via React Query only; error/not-found pages follow App Router conventions; `global-error.tsx`'s critical-CSS exception documented in-file. |
| Technology Stack & Project Structure | ✅ PASS | Five new deps, all either pre-mandated by the master plan (throttler, schedule, twilio-as-provider) or industry-standard ops tooling (Sentry, compression). No styling/system deviations → no amendment required. |
| Development Workflow & Build Commands | ✅ PASS | Each sub-phase exits through typecheck → tests → `pnpm turbo run build`; CSP and Sentry wiring are exactly the class of change only the build gate catches. |

**Result**: no violations. Complexity Tracking is empty. Gate PASSED — cleared for `/speckit-tasks`.

## Project Structure

### Documentation (this phase)

```text
specs/009-production-readiness/
├── proposal.md          # Audit findings + ROI-prioritized proposals (primary deliverable)
├── plan.md              # This file
├── research.md          # Phase 0 — decisions R1–R11
├── data-model.md        # Phase 1 — schema deltas + state machines + retention
├── quickstart.md        # Phase 1 — verification walkthrough per sub-phase
├── contracts/
│   └── dashboard-widgets.md  # Action Items / Follow-ups / Birthdays / Notifications API
└── tasks.md             # Phase 2 output (/speckit-tasks — NOT created by /speckit-plan)
```

### Source code touch map (repository root)

```text
apps/api/src/
├── main.ts                      # A2 filter, A6 swagger gate + shutdown + compression
├── app.module.ts                # ThrottlerModule, ScheduleModule, APP_FILTER
├── config/env.validation.ts     # A5 widened schema
├── common/
│   ├── filters/                 # NEW — AllExceptionsFilter
│   └── tenant/tenant-prisma.ts  # B1/C — TENANT_MODELS += SoapNote, Notification, ClinicNotificationConfig
├── auth/auth.service.ts         # A3 time-boxed lockout
├── dashboard/                   # NEW — M8 module + widget endpoints (009-B)
├── notifications/               # NEW — service, providers, cron, in-app endpoints (009-C)
├── webhooks/                    # NEW — Twilio inbound + status callbacks (009-C)
└── maintenance/                 # NEW — retention crons (A7)

apps/web/src/
├── app/global-error.tsx                     # NEW (A1)
├── app/[locale]/{error,not-found}.tsx       # NEW (A1)
├── app/[locale]/(app)/**/loading.tsx        # NEW (D3)
├── app/[locale]/(app)/dashboard/            # 009-B page shell + DashboardPageClient
├── components/{Toast,ConfirmDialog,NotificationBell}/  # NEW primitives (D2, C2)
├── features/dashboard/                      # NEW — widgets + hooks + skeletons
├── features/notifications/                  # NEW — api hooks + popover list
├── lib/api-client.ts                        # A8 retry policy, error envelope parsing
└── next.config.mjs                          # A9 headers(), A5 env assertion

packages/shared/src/schemas/                 # notification.ts, dashboard widgets, apiError
packages/utils/src/{dashboard,notifications}/ # pure helpers + Jest suites
packages/db/prisma/                          # migrations per data-model.md
```

## Phase 2 approach (for /speckit-tasks)

Generate tasks per sub-phase in strict order **A → B → C → D**; A is a launch gate (no production deploy before it completes). Within A, the B1 migration precedes 009-B work. Twilio sender registration is a calendar-time external task opened at the start of A. Each sub-phase terminates with the three constitutional gates.

---
**Stop point**: `/speckit-plan` ends here. Run `/speckit-tasks` to generate `tasks.md` for sub-phase A.
