# Contract: Dashboard Widget Endpoints (Phase 009-B)

Extends the M8 dashboard contract ([../../001-clinic-management-platform/contracts/dashboard.md](../../001-clinic-management-platform/contracts/dashboard.md) — metrics/agenda/activity are implemented exactly as specified there). This document adds the three new widgets: Action Items, Follow-ups, Birthdays.

Common rules (all endpoints):
- `JwtAuthGuard` + request-scoped `TenantContext`; every query auto-scoped by the tenant Prisma extension (requires B1: `SoapNote.clinicId`).
- Read-only `GET`s. Zod response schemas in `packages/shared/src/schemas/dashboard.ts`; DTOs via `z.infer`.
- Supertest E2E per endpoint: Auth (401), Tenant Isolation (cross-clinic probe), DTO/Query Validation (400), Happy Path, empty-clinic shape (`{ items: [] }`, never null).

## GET /dashboard/action-items

Server-computed to-do list. No new tables — three parallel queries merged by a pure helper (`packages/utils/src/dashboard/buildActionItems.ts`).

Response `200`:

```jsonc
{
  "items": [
    // discriminated union on "type", ordered by urgency then time
    { "type": "unconfirmed_appointment", "appointmentId": "…", "startsAt": "ISO",
      "patient": { "id": "…", "fullName": "…" } },           // status SCHEDULED, startsAt within next 24 h
    { "type": "missing_soap_note", "appointmentId": "…", "endedAt": "ISO",
      "patient": { "id": "…", "fullName": "…" } },           // status COMPLETED, last 7 days, no soapNote
    { "type": "reminder_failed", "appointmentId": "…", "startsAt": "ISO",
      "patient": { "id": "…", "fullName": "…" } }            // reminderState FAILED (009-C; empty array until then)
  ]
}
```

Query: none. Caps: 25 items per category.

## GET /dashboard/follow-ups

Patients due a re-book: most recent appointment is `COMPLETED`, ended more than `weeks` ago, and **no future appointment exists** (excluding `CANCELLED`/`NO_SHOW`, soft-deleted rows excluded by the extension).

Query: `?weeks=` int, default `4`, Zod `.int().min(1).max(26)`.

Response `200`:

```jsonc
{
  "items": [
    { "patient": { "id": "…", "fullName": "…", "phoneE164": "…" },
      "lastVisitAt": "ISO", "weeksSinceLastVisit": 6 }
  ]
}
```

Ordered by `lastVisitAt ASC` (longest-waiting first). Cap 50.

## GET /dashboard/birthdays

Patients whose birthday (month/day) falls within the window, clinic-local. Requires `Patient.dateOfBirth` (optional field — patients without it simply never appear).

Query: `?days=` int, default `7`, Zod `.int().min(1).max(31)`.

Response `200`:

```jsonc
{
  "items": [
    { "patient": { "id": "…", "fullName": "…" },
      "dateOfBirth": "1985-02-29", "nextBirthday": "2027-02-28", "turningAge": 42 }
  ]
}
```

Edge cases (Jest-tested in `packages/utils/src/dashboard/birthdayWindow.ts`): Feb 29 in non-leap years → Feb 28; window crossing year boundary (late Dec → early Jan); clinic timezone determines "today".

## Contract: In-app Notifications (Phase 009-C)

### GET /notifications

Query: `?unreadOnly=` boolean (default false), `?cursor=` (cuid, optional), `?limit=` int default 20 max 50.

Response `200`: `{ "items": NotificationResponse[], "nextCursor": string | null, "unreadCount": number }`

`NotificationResponse` is a Zod discriminated union on `type` (`reminder_failed | appointment_confirmed | action_items_digest | system_alert`) — payload fields typed per variant, timestamps ISO.

### PATCH /notifications/:id/read

Marks one notification read (idempotent — already-read returns 200 unchanged). `404` if not in caller's clinic (tenant extension).

### POST /notifications/read-all

Marks all of the caller's unread notifications read. Response `200`: `{ "updated": number }`.

### Polling contract (web)

`useUnreadNotificationCount` — React Query, `refetchInterval: 60_000`, `staleTime: 55_000`, key `['notifications','unread-count']`; popover list query mounts only while open. No realtime transport in v1 (see research.md R4).
