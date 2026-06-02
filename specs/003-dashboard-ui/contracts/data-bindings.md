# Data-binding Contract: widget → endpoint mapping

**Feature**: 003-dashboard-ui | **Date**: 2026-06-02

Authoritative mapping from each design tile to its data source, the React Query hook
that feeds it, and — for tiles with no M8 source — the resolved non-deceptive behavior
(FR-110). "Backed" tiles ship live in 003; "Gap" tiles ship as styled placeholders
behind the `enabledDashboardWidgets` capability set, lighting up when the future
**M8.1 dashboard-analytics** backend lands.

## Endpoints consumed (all from M8, same-origin `/api` proxy)

| Hook                   | Method & path                    | Zod schema (shared)               |
| ---------------------- | -------------------------------- | --------------------------------- |
| `useDashboardMetrics`  | `GET /dashboard/metrics`         | `dashboardMetricsResponseSchema`  |
| `useDashboardAgenda`   | `GET /dashboard/agenda?date=`    | `dashboardAgendaResponseSchema`   |
| `useDashboardActivity` | `GET /dashboard/activity?limit=` | `dashboardActivityResponseSchema` |

All three: `JwtAuthGuard` + `TenantContext` auto-scoping (M8). The web client uses the
relative `/api` base URL so cookies stay first-party (CLAUDE.md §8).

## Tile bindings

| Tile / value                   | Binding                                                             | Behavior                                                                |
| ------------------------------ | ------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| Hero greeting / weekday / date | Client clock + `useFormatter` (locale + clinic tz)                  | **Backed** (no fetch)                                                   |
| Hero summary counts            | `agenda.items.length` + derived today-SOAP from metrics             | **Backed** (partial — today-SOAP shown only if derivable; else omitted) |
| Today's Snapshot (agenda)      | `useDashboardAgenda` → `AgendaRowVM[]`                              | **Backed**                                                              |
| Active Patients (count)        | `useDashboardMetrics.activePatients`                                | **Backed**                                                              |
| Treatments week / month        | `useDashboardMetrics.appointmentsThisWeek` / `…Month` (relabeled)   | **Backed**                                                              |
| Recent Activity feed           | `useDashboardActivity` (design B omits the tile; optional add-back) | **Backed if rendered**                                                  |
| KPI deltas (`+5%`, `+12%`)     | none (M8 has no trends)                                             | **Gap** — render tile without the `Delta` pill                          |
| New vs Returning split         | none                                                                | **Gap** — `SplitBar` hidden / placeholder                               |
| Treatments sparkline           | none (time-series)                                                  | **Gap** — sparkline hidden / placeholder                                |
| Monthly Revenue (ring+spark)   | none (revenue = invoicing, M10)                                     | **Gap** — placeholder tile or hidden                                    |
| Treatment Mix donut (%)        | none (no per-type aggregation)                                      | **Gap** — placeholder tile or hidden                                    |
| Action Items — Missing SOAP    | none (derivable; not an endpoint)                                   | **Gap** — placeholder                                                   |
| Action Items — Needs next appt | none                                                                | **Gap** — placeholder                                                   |
| Birthdays this week            | none (needs `Patient.dateOfBirth` endpoint)                         | **Gap** — placeholder                                                   |
| Follow-ups Needed              | none                                                                | **Gap** — placeholder                                                   |

## Per-widget state machine (Backed tiles)

Each backed tile renders exactly one of:

1. **loading** — its own `*Skeleton` while React Query `isPending`;
2. **error** — inline message + retry (`refetch`) while `isError` (does not blank siblings — FR-104);
3. **empty** — defined empty state when the response is valid but empty (`0` / `[]`);
4. **ready** — the view-model-bound content.

## Gap-tile rule (FR-110)

A Gap tile MUST NOT display fabricated numbers. It either:

- is **excluded** from the rendered grid (not in `enabledDashboardWidgets`), the bento
  grid template collapsing gracefully; **or**
- renders a **labelled placeholder** ("Coming soon" via an i18n key) with no numeric
  content.

The default for 003 is **exclude** (hidden), keeping production honest; the maintainer
may flip individual tiles to the placeholder variant. The mock values in
`design/clinic-data.jsx` are reference-only and MUST NOT ship.

## Backend deltas deferred to M8.1 (out of scope for 003)

To light up the Gap tiles later, M8.1 would add (each tenant-scoped, read-only): a
treatment-type mix aggregation, week-over-week trend deltas + sparkline series, a
new/returning patient split, upcoming birthdays (from `Patient.dateOfBirth`), a
follow-ups-due query, and an action-items query (appointments completed without a SOAP
note; patients with no upcoming appointment). Revenue depends on M10 (invoicing). These
are listed here only to scope 003 out of them — they are specified separately.
