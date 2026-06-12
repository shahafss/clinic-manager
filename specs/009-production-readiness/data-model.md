# Phase 009 — Data Model Changes

All changes are additive (expand/backfill/contract where a `NOT NULL` lands on an existing table). Every new tenant-carrying model is added to `TENANT_MODELS` in `apps/api/src/common/tenant/tenant-prisma.ts`.

## Changed models

### Patient (009-B — Birthdays widget)

| Field | Type | Notes |
| --- | --- | --- |
| `dateOfBirth` | `DateTime? @db.Date` | Optional; calendar date, no time component. Added to `patientSchema` (Zod, `z.coerce.date()` with a not-in-future refinement) and `PatientForm`. |
| `whatsappOptOut` | `Boolean @default(false)` | (009-C) Consent flag; reminder cron skips opted-out patients → `reminderState = SKIPPED`. Editable on the patient form. |

### Appointment (009-C — reminder pipeline)

| Field | Type | Notes |
| --- | --- | --- |
| `reminderState` | `ReminderState @default(PENDING)` | New enum: `PENDING \| SENT \| FAILED \| SKIPPED` (per the M9 contract). |
| `reminderSentAt` | `DateTime?` | Set on successful send. |
| `reminderAttempts` | `Int @default(0)` | Retry budget tracking (max 3). |

New index: `@@index([reminderState, startsAt])` — the cron's selection query.

### SoapNote (009-A / B1 — tenant-guard coverage)

| Field | Type | Notes |
| --- | --- | --- |
| `clinicId` | `String` (+ relation to `Clinic`) | 3-step migration: nullable → backfill `UPDATE "SoapNote" SET "clinicId" = p."clinicId" FROM "Patient" p WHERE ...` → `NOT NULL`. Then add `SoapNote` to `TENANT_MODELS`. |

New index: `@@index([clinicId, createdAt])`.

### User — no schema change

Lockout becomes time-boxed in code: locked ⇔ `lockedAt > now() − 15 min`. `failedLoginAttempts`/`lockedAt` reset on successful login after window expiry.

## New models

### Notification (009-C — in-app center)

```prisma
enum NotificationType {
  REMINDER_FAILED        // a WhatsApp reminder exhausted retries
  APPOINTMENT_CONFIRMED  // patient replied & confirmed via WhatsApp
  ACTION_ITEMS_DIGEST    // daily summary: unconfirmed / undocumented items
  SYSTEM_ALERT           // operational notices (e.g. provider config issue)
}

model Notification {
  id        String           @id @default(cuid())
  clinicId  String
  clinic    Clinic           @relation(fields: [clinicId], references: [id])
  userId    String
  user      User             @relation(fields: [userId], references: [id])
  type      NotificationType
  payload   Json             // type-specific, validated by a Zod discriminated union in packages/shared
  readAt    DateTime?
  createdAt DateTime         @default(now())

  @@index([userId, readAt, createdAt])
  @@index([clinicId, createdAt])
}
```

Tenant-scoped (in `TENANT_MODELS`). `payload` shapes live in `packages/shared/src/schemas/notification.ts` as a Zod discriminated union on `type` — no `any`, no casts at read time.

### ClinicNotificationConfig (009-C)

```prisma
model ClinicNotificationConfig {
  id               String   @id @default(cuid())
  clinicId         String   @unique
  clinic           Clinic   @relation(fields: [clinicId], references: [id])
  remindersEnabled Boolean  @default(false)
  provider         String   @default("twilio")  // adapter key; v1 ships only twilio
  whatsappSenderId String?                      // Twilio sender (e.g. "whatsapp:+9725…")
  sendHourLocal    Int      @default(10)        // clinic-local dispatch hour (0–23)
  createdAt        DateTime @default(now())
  updatedAt        DateTime @updatedAt
}
```

One row per clinic (created lazily on first settings save). Twilio account credentials stay in API env vars — per-clinic rows hold only the sender identity, never secrets.

### WebhookEvent (009-C)

```prisma
model WebhookEvent {
  id                String   @id @default(cuid())
  provider          String   // "twilio"
  providerMessageId String   @unique  // idempotency key (Twilio MessageSid)
  kind              String   // "inbound_message" | "status_callback"
  payload           Json     // raw normalized payload, audit trail
  processedAt       DateTime?
  createdAt         DateTime @default(now())

  @@index([provider, createdAt])
}
```

NOT tenant-scoped (arrives unauthenticated, pre-tenant-resolution; signature-verified instead). Sender→patient matching resolves the clinic afterwards in `NotificationService.handleIncoming`.

### AuditAction (009-A / B2)

```prisma
enum AuditAction {
  ATTACHMENT_VIEW
  ATTACHMENT_DOWNLOAD  // new — logged by the existing download-url endpoint
}
```

## State transitions

### Appointment.reminderState

```
PENDING ──(cron claims via updateMany guard, send OK)──────────▶ SENT
PENDING ──(no patient phone / opt-out / appointment past)──────▶ SKIPPED
PENDING ──(send error, attempts < 3)───────────────────────────▶ PENDING (attempts++)
PENDING ──(send error, attempts == 3)──────────────────────────▶ FAILED  (+ Notification REMINDER_FAILED)
SENT    ──(inbound confirm match, ±48 h)──── Appointment.status ▶ CONFIRMED (reminderState unchanged)
```

`SENT/FAILED/SKIPPED` are terminal for the reminder pipeline; rescheduling an appointment (startsAt change into the future) resets `reminderState` to `PENDING` and `reminderAttempts` to 0 in `AppointmentService.update`.

## Retention / hygiene jobs (009-A)

| Data | Policy |
| --- | --- |
| `RefreshToken` | Daily cron deletes rows with `expiresAt < now − 30d` OR `revokedAt < now − 30d`. |
| `WebhookEvent` | Same cron, delete `createdAt < now − 90d` (processed only). |
| `Notification` | Delete read notifications older than 90 d. |
