# 018 — Hook inventory (FR-041, SC-009)

## Before

Recorded 2026-12-13 during planning on `018-dashboard-treatments-redesign` at `b6b0dc6`, before any 018 code change; T001 re-checks it at the commit Phase C starts from and records any difference here.

Scope: `apps/web/src/features/dashboard/`, `apps/web/src/features/treatment-types/`, `apps/web/src/app/[locale]/(app)/dashboard/`, `apps/web/src/app/[locale]/(app)/treatment-types/`. Method: a scan of every `data-cy="…"`, `data-testid="…"` and `data-testid={…}` in those folders.

| Hook | File (under `apps/web/src/features/dashboard/`) | Element role |
|---|---|---|
| `dashboard-page` | `DashboardPageClient.tsx` | page wrapper |
| `dashboard-grid` | `DashboardPageClient.tsx` | tile grid |
| `dashboard-hero` | `components/DashboardHero.tsx` | greeting band |
| `qa-new-appointment`, `qa-add-patient` | `components/DashboardHero.tsx` → `components/QuickActionButton.tsx` (`data-testid={testId}`) | quick actions |
| `agenda-tile`, `agenda-empty`, `agenda-error`, `agenda-retry` | `components/AgendaTile.tsx` | today's list and its states |
| `agenda-skeleton` | `skeletons/AgendaTileSkeleton.tsx` | skeleton |
| `kpi-tile-${widget}`, `kpi-error-${widget}`, `kpi-retry-${widget}` (widget = `treatments`, `activePatients`) | `components/KpiTile.tsx` | number tiles and states |
| `kpi-skeleton` | `skeletons/KpiTileSkeleton.tsx` | skeleton |
| `treatment-mix-skeleton` | `skeletons/TreatmentMixTileSkeleton.tsx` | skeleton |
| `action-items-tile`, `action-items-empty`, `action-items-skeleton` | `components/ActionItemsTile.tsx` | action items |
| `followups-tile`, `followups-empty`, `followups-skeleton` | `components/FollowupsTile.tsx` | follow-ups |
| `birthdays-tile`, `birthdays-empty`, `birthdays-skeleton` | `components/BirthdaysTile.tsx` | birthdays |
| `activity-tile`, `activity-empty`, `activity-error`, `activity-retry` | `components/ActivityTile.tsx` | recent activity |
| `activity-skeleton` | `skeletons/ActivityTileSkeleton.tsx` | skeleton |

The treatment-types area and both `app/…/{dashboard,treatment-types}/` folders have **no** hooks. The dashboard loading screen (`app/[locale]/(app)/dashboard/loading.tsx`) is found by Cypress through `[aria-label="Loading dashboard"]` (an English literal; FR-042 changes that selector).

Total: 32 hook values (counting both `kpi-*` widgets), all kept by FR-041.

**T001 re-check (2026-12-15, `b6b0dc6`, no 018 code change yet)**: no difference. The same scan finds the same hook values in the same files; the treatment-types area and both `app/…/{dashboard,treatment-types}/` folders have none.

## After

Recorded 2026-12-15 (T062), after batch I. Test clinic with sample data, Hebrew, 1440×900 and 390×844, plus a code scan of the same folders.

**Kept hooks (contracts §4.1)**: all 32 values are in the code, each on the same role. Files that changed: `dashboard-hero`, `qa-*` → `DashboardHeading.tsx`; `kpi-*` → `NumberTile.tsx`; the `action-items` / `followups` / `birthdays` skeleton hooks are also used by `loading.tsx`.

**DOM count on the loaded dashboard** (the same at both widths): `dashboard-page`, `dashboard-hero`, `dashboard-grid`, `qa-new-appointment`, `qa-add-patient`, `agenda-tile`, `kpi-tile-treatments`, `kpi-tile-activePatients`, `treatment-mix-tile`, `action-items-tile`, `followups-tile`, `birthdays-tile`, `activity-tile`, `revenue-tile` 1 each; `agenda-row` 5; `attention-row` 3 (`attention-open` 1, `attention-add-summary` 2). `data-next` 0 at that moment: every sample appointment had already started (21:00), which is the rule.

**New hooks (contracts §4.2)**: all in the code. DOM count on `/treatment-types` with the add dialog open (the same at both widths): `treatment-types-add`, `treatment-types-filter`, `treatment-type-dialog`, `treatment-type-save`, `treatment-type-color-chooser`, `treatment-type-preview` 1 each; `treatment-type-row`, `-switch`, `-edit` 8 each (8 types); `treatment-type-swatch` 8. `treatment-types-table` is on the wide table (not counted: the query looked for the singular prefix and the page was first opened at 390; checked in code).

**From code only** (not on screen with this data): the `-empty`, `-error`, `-retry` and skeleton hooks, `dashboard-loading`, `treatment-types-skeleton`. Extra hook, not in the contract: `treatment-type-error` (the dialog's save error).

**Note**: in the hidden browser pane the dashboard's markup is in the page twice, because React keeps its streamed copy in `<div hidden id="S:0">` until an animation frame runs, and a hidden pane runs none. `/calendar`, which 018 does not touch, shows the same. It is not a second page.
