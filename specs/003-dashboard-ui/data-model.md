# Phase 1 — Data Model: Dashboard UI

**Feature**: 003-dashboard-ui | **Date**: 2026-06-02

This feature introduces **no new persistent entities, tables, Prisma models, or
migrations**. It is a read-only UI over the M8 dashboard endpoints. What follows are
the **client-side view-models** the components consume — all derived from the M8 Zod
response schemas (`packages/shared/src/schemas/dashboard.ts`) plus pure shaping helpers
in `packages/utils`. Types are inferred via `z.infer` (Principle IV — no `any`, no
casts).

## Source response models (owned by M8 — referenced, not redefined)

- **`DashboardMetrics`** — `{ activePatients, appointmentsThisWeek,
appointmentsThisMonth, soapNotesThisMonth }`, all non-negative integers.
- **`DashboardAgenda`** — `{ date: string, items: AgendaItem[] }` where
  `AgendaItem = { id, startsAt, endsAt, status, patient: { id, firstName, lastName },
treatmentType: { name, color } }`.
- **`DashboardActivity`** — `{ items: ActivityItem[] }`, `ActivityItem` a discriminated
  union on `type: 'patient_added' | 'soap_note_created'`.

Full semantics: `specs/001-clinic-management-platform/contracts/dashboard.md`.

## Client view-models (shaped in the web app / utils)

### `AgendaRowVM`

Derived from `AgendaItem` for the "Today's Snapshot" tile.

- `id: string`
- `time: string` — `startsAt` formatted in clinic-local tz via locale formatter
- `durationMinutes: number` — `(endsAt - startsAt)` via pure util `minutesBetween`
- `patientName: string` — `formatName(firstName, lastName)` (existing util)
- `patientInitials: string` — `initials(firstName, lastName)` (pure util)
- `treatmentLabel: string`, `accentColor: string` — from `treatmentType`
- `chip: { tone: ChipTone; labelKey: string }` — from `appointmentStatusToChip(status)` (D7)

### `KpiTileVM`

Used by the Active Patients / Treatments tiles (backed subset of the design KPI tile).

- `valueLabelKey: string`, `value: number`
- `secondary?: { labelKey: string; value: number }` — e.g. "this month"
- `delta?` — **omitted** when no trend source exists (gap, D1); the tile renders
  without the delta pill rather than fabricating one.

### `ChartGeometry` (pure, in `packages/utils`)

Stateless geometry derived from numeric inputs — no DOM, no React:

- `sparklinePoints(data: number[], width, height, pad): Point[]` + `sparklinePath(...)`
- `donutSegments(values: number[], gap): { dash: number; offset: number }[]`
- `progressFraction(value, max): number` — clamped to `[0, 1]`
- `splitBarPercents(values: number[]): number[]` — sums to 100, handles total 0

### Capability flag (gap handling, D1 / FR-110)

- `DashboardWidgetKey` — string-literal union of tile ids (`'agenda' | 'activePatients'
| 'treatments' | 'treatmentMix' | 'revenue' | 'birthdays' | 'followups' |
'actionItems' | 'activity'`).
- `enabledDashboardWidgets: Set<DashboardWidgetKey>` — backed tiles are enabled;
  gap tiles are excluded (hidden) or rendered with a placeholder state, never with
  mock data. Resolved per `contracts/data-bindings.md`.

## Validation rules

- Every API response is parsed through its M8 Zod schema before reaching a component;
  parse failure routes to the widget's inline error state (FR-104), not a thrown render.
- View-model shaping functions are **total** (defined for empty arrays, zero totals,
  single-element data) — see the unit-test edge cases in `research.md` D10.

## State transitions

None. All data is read-only; there are no mutations, optimistic updates, or status
machines in this feature (Quick Actions are navigation only — FR-105).
