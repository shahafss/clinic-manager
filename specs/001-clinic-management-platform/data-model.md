# Phase 1 Data Model: Clinic Management Platform

The persistence model is PostgreSQL 16 via Prisma 5; the schema lives at
`packages/db/prisma/schema.prisma`. Conventions: cuid primary keys (URL-safe, sortable, no
PII); all monetary values stored as integer cents; all timestamps stored in UTC and rendered
in the clinic's timezone by `packages/utils/date`. Every domain table carries `clinicId` and
is filtered by the tenant Prisma extension.

**Status legend**: ✅ shipped in M1 · ⬜ planned in a later milestone.

## Entity overview

| Entity                   | Milestone | Tenant-scoped       | Status |
| ------------------------ | --------- | ------------------- | ------ |
| Clinic                   | M1        | n/a (is the tenant) | ✅     |
| User                     | M1        | yes (`clinicId`)    | ✅     |
| RefreshToken             | M1        | via User            | ✅     |
| Patient                  | M3        | yes                 | ⬜     |
| Attachment               | M3        | via Patient         | ⬜     |
| TreatmentType            | M4        | yes                 | ⬜     |
| Appointment              | M5        | yes                 | ⬜     |
| RecurrenceRule           | M5        | via Appointment     | ⬜     |
| SoapNote                 | M6        | via Patient         | ⬜     |
| ClinicNotificationConfig | M7        | yes (1:1 Clinic)    | ⬜     |
| WebhookEvent             | M7        | no (platform-level) | ⬜     |
| InvoiceConfig            | M8        | yes (1:1 Clinic)    | ⬜     |
| Invoice                  | M8        | via Appointment     | ⬜     |

## Entities

### Clinic ✅

The tenant boundary. Owns all clinic-scoped data.

- `id` (cuid, PK), `name`, `timezone` (default `Asia/Jerusalem`), `locale` (default `he-IL`),
  `createdAt`.
- Relations: has many `User`, `Patient`, `Appointment`, `TreatmentType`; has one optional
  `InvoiceConfig` and `ClinicNotificationConfig`.

### User ✅

An authenticated account belonging to one clinic.

- `id` (cuid, PK), `email` (unique), `passwordHash` (bcrypt cost 12), `fullName`, `role`
  (`UserRole`, default `PRACTITIONER`), `clinicId` (FK), `createdAt`, `updatedAt`.
- Relations: belongs to `Clinic`; has many `RefreshToken` and authored `Appointment`.
- Validation: email format; password strength enforced at signup; one clinic per user.
- `UserRole` enum: `PRACTITIONER`, `SYSTEM_ADMIN`. (Spec's "Visitor" is an unauthenticated
  state, not a stored role.)

### RefreshToken ✅

A rotating refresh token, stored hashed.

- `id` (cuid, PK), `userId` (FK), `tokenHash` (unique), `expiresAt`, `revokedAt` (nullable).
- Reuse detection: presenting a revoked token revokes the whole token family.

### Patient ⬜ (M3)

A person treated at the clinic.

- `id` (cuid, PK), `clinicId` (FK), `fullName`, `phoneE164`, `email` (nullable),
  `mainComplaint` (nullable), `notes` (nullable), `deletedAt` (nullable — soft delete),
  `createdAt`, `updatedAt`.
- Relations: belongs to `Clinic`; has many `Appointment`, `SoapNote`, `Attachment`.
- Validation: `phoneE164` normalized to E.164 by `packages/utils/phone`; email format when
  present; `fullName` required and non-empty.
- Soft delete: `deletedAt` set instead of row removal (clinical/regulatory retention);
  soft-deleted patients are excluded from the directory and re-fetch returns 404.
- Indexes: `[clinicId, fullName]`, `[clinicId, phoneE164]` (search by name and phone).

### Attachment ⬜ (M3)

A file linked to a patient profile.

- `id` (cuid, PK), `patientId` (FK), `fileName`, `storageKey` (object-storage key),
  `mimeType`, `sizeBytes`, `uploadedAt`.
- Validation: MIME allowlist and maximum size enforced in the DTO before a presigned upload
  URL is issued.

### TreatmentType ⬜ (M4)

A category of service.

- `id` (cuid, PK), `clinicId` (FK), `name`, `defaultDurationMin` (int), `colorHex`,
  `defaultPriceCents` (nullable int), `isActive` (default `true`).
- Validation: `name` unique within a clinic (duplicate → 409); `colorHex` a valid hex color;
  `defaultDurationMin` positive.
- Defaults seeded on signup: "General consultation", "Cosmetic", "Pain relief".
- Deactivation (`isActive = false`) hides the type from new appointments but leaves
  historical appointments intact.

### Appointment ⬜ (M5)

A scheduled session linking a patient and a treatment type to a time slot.

- `id` (cuid, PK), `clinicId` (FK), `practitionerId` (FK → User), `patientId` (FK),
  `treatmentTypeId` (FK), `startsAt`, `endsAt`, `status` (`AppointmentStatus`, default
  `SCHEDULED`), `notes` (nullable), `recurrenceRuleId` (nullable FK), `reminderState`
  (`ReminderState`, default `PENDING`), `reminderSentAt` (nullable), `createdAt`,
  `updatedAt`.
- Relations: belongs to `Clinic`, `User` (practitioner), `Patient`, `TreatmentType`;
  optionally belongs to a `RecurrenceRule`; has one optional `Invoice` and `SoapNote`.
- Validation: `endsAt` derived from `startsAt` + treatment-type duration (editable);
  overlap with another appointment for the same practitioner is detected and surfaced as a
  warning/conflict.
- Indexes: `[clinicId, startsAt]`, `[practitionerId, startsAt]`, `[patientId, startsAt]`.

### RecurrenceRule ⬜ (M5)

The pattern generating a recurring series.

- `id` (cuid, PK), `rrule` (RFC-5545 RRULE string), `startsAt`, `endsAt` (nullable).
- Relations: has many `Appointment` (materialized occurrences for ~12 weeks ahead).
- A single occurrence can be edited or cancelled without affecting the rule or its siblings.

### SoapNote ⬜ (M6)

A structured treatment summary.

- `id` (cuid, PK), `patientId` (FK), `appointmentId` (nullable, unique FK), `authorId`
  (FK → User), `subjective`, `objective`, `assessment`, `plan`, `createdAt`, `updatedAt`.
- Relations: many per `Patient`; at most one per `Appointment` (the `@unique` on
  `appointmentId`).
- Validation: the four SOAP sections are trimmed, non-empty where required, and length-capped
  by `packages/utils/soap/validateSoap`; a note may only reference an appointment in the
  same clinic. Updates preserve `createdAt`.
- Index: `[patientId, createdAt]`.

### ClinicNotificationConfig ⬜ (M7)

Per-clinic notification transport configuration.

- `id` (cuid, PK), `clinicId` (unique FK — 1:1 with Clinic), `providerKey`
  (`TWILIO_WA` | `WA_WEB_QR` | `TWILIO_SMS`), `configEncrypted` (provider-specific secret
  blob, encrypted at rest), `pairedPhoneE164` (nullable), `pairedAt` (nullable), `isActive`
  (default `true`), `updatedAt`.

### WebhookEvent ⬜ (M7)

An inbound webhook record for idempotency and audit. Platform-level (not clinic-scoped).

- `id` (cuid, PK), `provider`, `externalId` (nullable, unique — the provider message id),
  `rawPayload` (JSON), `processedAt` (nullable), `errorMessage` (nullable), `receivedAt`.
- Reprocessing a duplicate `externalId` is a no-op.

### AuditLog ⬜ (M6.1)

An append-only record of sensitive PHI access. M6.1 only writes one action
(`ATTACHMENT_VIEW`); the model is shaped so future actions (download, SOAP read,
patient export) reuse the same table.

- `id` (cuid, PK), `clinicId` (FK → Clinic — tenant scope), `userId` (FK → User —
  who performed the action), `action` (`AuditAction` enum), `resourceType`
  (string — e.g. `"Attachment"`), `resourceId` (string — the target entity's id),
  `metadata` (Json, nullable — IP, user-agent, attachment `fileName`/`mimeType`
  snapshot), `createdAt`.
- Relations: belongs to `Clinic` and `User`. Append-only — the API never exposes
  update or delete endpoints; the row stays even if the target resource is later
  deleted (the `resourceId` is intentionally a plain `String`, not a FK, so a
  cascade can't erase the audit trail).
- Tenant scoping: rows are filtered by `clinicId` through the same Prisma
  extension that scopes patients and SOAP notes — a clinic can never read another
  clinic's audit history.
- Indexes: `[clinicId, createdAt]` (per-clinic review), `[resourceType, resourceId, createdAt]`
  (per-resource access history).
- Write contract: the audit row is inserted **synchronously, in the same
  transaction as** (or immediately before) the action it records. A failed audit
  `INSERT` aborts the request so a successful response always implies a logged
  access.

### InvoiceConfig ⬜ (M8)

Per-clinic accounting-provider configuration.

- `id` (cuid, PK), `clinicId` (unique FK — 1:1 with Clinic), `provider`
  (`MORNING` | `ICOUNT`), `apiKeyEncrypted` (AES-256-GCM at rest), `defaultDocType`
  (nullable).

### Invoice ⬜ (M8)

A receipt issued through external accounting software.

- `id` (cuid, PK), `appointmentId` (unique FK — one invoice per appointment),
  `externalProvider`, `externalId`, `externalUrl` (nullable), `amountCents` (int),
  `currency` (default `ILS`), `status`, `issuedAt`.

## Enumerations

- **UserRole**: `PRACTITIONER`, `SYSTEM_ADMIN`.
- **AppointmentStatus**: `SCHEDULED`, `CONFIRMED`, `COMPLETED`, `CANCELLED`, `NO_SHOW`.
- **ReminderState**: `PENDING`, `SENT`, `CONFIRMED`, `FAILED`, `SKIPPED`.
- **AuditAction**: `ATTACHMENT_VIEW` (M6.1). Reserved for future extension to
  `ATTACHMENT_DOWNLOAD`, `SOAP_NOTE_READ`, `PATIENT_EXPORT`.

## State transitions

### Appointment status

Enforced by a pure reducer in `packages/utils/appointment/statusTransitions.ts`. Illegal
transitions are rejected (API returns 409).

```
SCHEDULED ──▶ CONFIRMED ──▶ COMPLETED
    │             │
    ├──▶ CANCELLED (terminal)
    └──▶ NO_SHOW   (terminal)
                  CONFIRMED ──▶ NO_SHOW (terminal)
```

- `SCHEDULED → CONFIRMED`: by practitioner action or by a patient confirmation reply.
- `CONFIRMED → COMPLETED`: practitioner marks the session done.
- `SCHEDULED|CONFIRMED → CANCELLED | NO_SHOW`: terminal; no further transitions.
- `COMPLETED`, `CANCELLED`, `NO_SHOW` are terminal.

### Reminder state

```
PENDING ──▶ SENT ──▶ CONFIRMED
   │          │
   │          └──▶ FAILED (after max retry attempts)
   └──▶ SKIPPED (e.g. no phone on file, or appointment already past)
```

- `PENDING → SENT`: reminder cron successfully hands the message to the provider.
- `SENT → CONFIRMED`: a recognized patient confirmation reply is matched to the appointment;
  also drives the appointment's `SCHEDULED → CONFIRMED` transition.
- `SENT → FAILED`: provider send fails after the retry budget (max 3 attempts).
- `PENDING → SKIPPED`: the reminder cannot or should not be sent.

## Mapping to functional requirements

| Requirement area                            | Entities                                                              |
| ------------------------------------------- | --------------------------------------------------------------------- |
| FR-001–FR-005 (accounts, roles, isolation)  | Clinic, User, RefreshToken                                            |
| FR-008–FR-016 (calendar & appointments)     | Appointment, RecurrenceRule, TreatmentType                            |
| FR-017–FR-023 (patient mini-CRM)            | Patient, Attachment, SoapNote                                         |
| FR-038–FR-041 (secure PHI viewer + audit)   | Attachment, AuditLog                                                  |
| FR-024–FR-029 (WhatsApp reminders)          | Appointment (`reminderState`), ClinicNotificationConfig, WebhookEvent |
| FR-030–FR-034 (invoicing)                   | Invoice, InvoiceConfig, TreatmentType (price)                         |
| FR-035–FR-037 (admin, integration security) | Clinic, User, InvoiceConfig, ClinicNotificationConfig                 |
