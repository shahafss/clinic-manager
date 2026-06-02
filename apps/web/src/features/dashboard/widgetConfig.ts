/**
 * The exhaustive set of dashboard widget identifiers.
 * Tiles with no backing endpoint are "gap" tiles — they are present in the
 * grid definition but excluded from `enabledDashboardWidgets` so they are
 * never rendered, preventing any fabricated data from appearing (D1 / FR-110).
 */
export type DashboardWidgetKey =
  | 'agenda'
  | 'activePatients'
  | 'treatments'
  | 'treatmentMix'
  | 'revenue'
  | 'birthdays'
  | 'followups'
  | 'actionItems'
  | 'activity';

/**
 * Single source of truth for which tiles render in the bento grid.
 *
 * `agenda`, `activePatients`, and `treatments` are backed by live M8 endpoints.
 * The remaining tiles are "gap" tiles: M8 does not yet serve their data, so they
 * render representative **placeholder** content behind a visible "Coming Soon"
 * overlay (see `ComingSoonOverlay`) — never silently fabricated live numbers.
 * This lets the full Heartwood bento layout be reviewed end-to-end while the
 * M8.1 (dashboard-analytics) backend is built.
 *
 * To return a gap tile to a hidden state, remove its key from this set.
 */
export const enabledDashboardWidgets: ReadonlySet<DashboardWidgetKey> = new Set<DashboardWidgetKey>(
  [
    'agenda',
    'activePatients',
    'treatments',
    'treatmentMix',
    'revenue',
    'birthdays',
    'followups',
    'actionItems',
  ],
);

/**
 * Subset of widgets that currently render placeholder ("Coming Soon") data
 * rather than live M8 data. Used by tiles to decide whether to show the overlay.
 */
export const placeholderDashboardWidgets: ReadonlySet<DashboardWidgetKey> =
  new Set<DashboardWidgetKey>(['treatmentMix', 'revenue', 'birthdays', 'followups', 'actionItems']);
