# Quickstart: Dashboard UI

**Feature**: 003-dashboard-ui | **Date**: 2026-06-02

How to build and verify this feature once `/speckit-tasks` has produced `tasks.md` and
the implementation lands. Commands are the constitution-mandated ones (CLAUDE.md §6).

## Prerequisites

- M8 dashboard endpoints available (`/dashboard/metrics`, `/agenda`, `/activity`) — or
  landing alongside this UI. Verify the shared schemas exist:
  `packages/shared/src/schemas/dashboard.ts`.
- M7 (i18n/RTL) and M7.5 (design-system/`next/font`) infrastructure present.
- Dependencies installed: `pnpm install` (no new deps are introduced by 003).

## Build & run

```bash
pnpm turbo run dev                 # web + api dev servers
# open the app, sign in, land on /dashboard
```

## Verify (Definition of Done — all three gates, in order)

```bash
# 1. Types
pnpm turbo run typecheck           # zero errors

# 2. Tests
pnpm --filter @clinic/utils test   # pure chart/status/util unit tests (Jest)
pnpm --filter web test:e2e         # Cypress: dashboard.cy.ts, dashboard-quick-actions.cy.ts,
                                   #          dashboard-rtl-motion.cy.ts (+ axe)

# 3. Production build (the only gate that catches client/server boundary + bundling errors)
pnpm turbo run build               # must succeed with no errors
```

## Manual smoke checklist

- [ ] `/dashboard` renders the bento layout: top nav, hero, tile grid.
- [ ] Today's Snapshot lists today's appointments in time order with status chips;
      cancelled/no-show excluded; empty clinic shows the calm empty state (no error).
- [ ] Active Patients + Treatments tiles show live numbers from `/dashboard/metrics`.
- [ ] Killing one endpoint (devtools offline / `cy.intercept` 500) shows that widget's
      inline retry **only** — siblings still render.
- [ ] Each widget shows a skeleton during a slow fetch.
- [ ] Quick-action buttons + nav items navigate to the expected routes.
- [ ] No gap tile (revenue, treatment-mix, birthdays, follow-ups, action items) shows a
      fabricated number — each is hidden or shows its "coming soon" placeholder.
- [ ] `he` locale mirrors the layout (RTL) and localizes all labels/numbers/dates.
- [ ] `prefers-reduced-motion: reduce` disables rise/fade/draw/count-up; final state shown.
- [ ] axe reports no serious/critical violations; full keyboard operability + focus rings.

## Where things live

- UI: `apps/web/src/features/dashboard/` (+ route shell
  `apps/web/src/app/(app)/dashboard/page.tsx`).
- Pure logic: `packages/utils/src/dashboard/`.
- Tokens/fonts: dashboard-scoped stylesheet under `apps/web/src/styles/`.
- Translation keys: `apps/web/messages/{he,en}.json`.
- Design reference: `specs/003-dashboard-ui/design/`.
- Contracts: `specs/003-dashboard-ui/contracts/`.
