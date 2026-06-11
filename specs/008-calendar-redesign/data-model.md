# Phase 1 Data Model — Calendar Redesign

**No persistence changes.** This is a UI-only feature: no Prisma schema, DTO, or
API contract is added or modified. This document records the **view-model** —
how existing data becomes pixels — so the redesign has a single, typed mapping
point.

## Source data (unchanged)

- `schemas.AppointmentResponse` — from `useAppointmentList(visibleWindow)`.
  Relevant fields: `id`, `startsAt`, `endsAt`, `status` (`AppointmentStatus`),
  `treatmentTypeId`, `patientName` (server-joined via Prisma include).
- `treatmentTypes` — from `useTreatmentTypeList()`: `id`, `name`, `colorHex`.

## Mapping: `AppointmentResponse → EventInput`

Single transform, unchanged location:
`appointmentsToEvents()` in `CalendarPageClient.tsx`. Produces FullCalendar
`EventInput` with `extendedProps`:

| `EventInput` field | Source |
| --- | --- |
| `id` | `appt.id` |
| `title` | treatment-type name (subtitle text) |
| `start` / `end` | `appt.startsAt` / `appt.endsAt` |
| `backgroundColor` / `borderColor` | `treatmentType.colorHex` (dynamic data) |
| `extendedProps.appointment` | full `appt` (for modal logic) |
| `extendedProps.colorHex` | treatment color |
| `extendedProps.status` | `appt.status` |
| `extendedProps.patientName` | `appt.patientName` |

> Redesign keeps this map intact. The block re-skin reads the **same**
> `extendedProps`; no new fields required.

## Status → design token (NEW typed map)

Replaces the raw-hex `STATUS_BG` in `CalendarEventBlock`. Exhaustive over the
`AppointmentStatus` union (no `any`, no cast). See `research.md` §2 — ⚠️ values
proposed pending confirmation (prototype's `cal-data.js` was absent).

```ts
const STATUS_TOKEN: Record<schemas.AppointmentStatus, string> = {
  SCHEDULED: 'var(--mist)',
  CONFIRMED: 'var(--status-ok)', // sage
  COMPLETED: 'var(--clay)',
  CANCELLED: 'var(--ink-3)',
  NO_SHOW: 'var(--status-warn)', // gold
};
```

## Derived view-model for the event block (presentation only)

Computed in CSS (container-queries), not stored — see `research.md` §3:

| Tier | Condition (block height) | Effect |
| --- | --- | --- |
| `regular` | ≥ 60px | name + subtitle (`type · room`) + time/status row |
| `small` | 42–60px | name + subtitle; hide time/status row |
| `tiny` | < 42px | name only |
| narrow | container width ≤ 8rem | status pill → status dot (existing rule) |

## Agenda grouping (NEW pure util)

Mobile Agenda mode groups the visible week's `events` by calendar day. Pure
function in `packages/utils/calendar` (Jest-tested), e.g.:

```ts
groupEventsByDay(events, rangeStart, rangeEnd) // → Array<{ day: Date; events: EventInput[] }>
```

Sorted chronologically; empty days included (prototype shows "No appointments").
No date math lives in the component (Principle II).
