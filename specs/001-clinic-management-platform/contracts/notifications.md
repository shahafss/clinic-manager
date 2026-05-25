# Contract: NotificationModule + WebhookModule (M8 — planned; was M7 before the 2026-05-25 dashboard renumbering)

Automated WhatsApp reminders (outbound) and the inbound webhook that turns patient replies
into appointment confirmations. Covers FR-024–FR-029.

## Architecture

Business code calls a transport-agnostic `NotificationService`; concrete providers
(`TwilioWhatsAppProvider` in v1) sit behind `INotificationProvider` and are resolved per
clinic from `ClinicNotificationConfig`. Pattern matching, reminder lookup, and status
transitions live in the service — providers are dumb pipes.

## Scheduled job (not an HTTP endpoint)

**Reminder cron** — runs daily per clinic-local time. Selects appointments starting in
24–25 h with `reminderState = PENDING`, builds a transport-agnostic `OutboundMessage`, and
calls `NotificationService.send`. On success: `reminderState = SENT`, `reminderSentAt` set.
On a retryable failure: `reminderState = FAILED` after the retry budget (max 3 attempts).
If the patient has no phone or the appointment is already past: `reminderState = SKIPPED`.

## Endpoints

### POST /webhooks/notifications/twilio

Public endpoint (signature-authenticated, not JWT). Receives inbound WhatsApp messages.

- Headers: `X-Twilio-Signature` — HMAC-SHA1 over the URL + form params. Verified before any
  processing.
- Behavior:
  1. Verify the signature; an invalid/missing signature returns `403` and persists nothing.
  2. Persist a `WebhookEvent` (idempotent on the provider message id).
  3. Translate the payload into a normalized `IncomingMessage`.
  4. `NotificationService.handleIncoming` matches the sender to the most recent `SENT`
     reminder for that patient (±48 h) and, on a recognized confirmation
     (`1`, `yes`, `confirm`, `כן`, `אישור`), transitions the appointment to `CONFIRMED`.
- Response `200`: always, after persisting — even for unrecognized text (recorded for
  audit, status unchanged) and for duplicates (no-op).
- Rate limited (`@nestjs/throttler`).

### POST /test/notifications/run-reminders

Test-only endpoint, mounted only when `NODE_ENV=test`. Triggers the reminder cron
synchronously so E2E and Cypress specs can drive it deterministically.

## Edge cases covered by E2E

- Outbound: an appointment 24 h out triggers exactly one normalized `OutboundMessage` to
  the in-memory `FakeNotificationProvider` with the correct `correlationId`; `reminderState`
  flips to `SENT`.
- Inbound idempotency: the same provider message id posted twice causes a single status
  transition; the second call is a `200` no-op.
- Signature failure: a missing/invalid `X-Twilio-Signature` returns `403`, persists nothing.
- Confirm path: a "1" reply transitions the matched appointment to `CONFIRMED`; unrecognized
  text leaves status unchanged but persists the `WebhookEvent`.
