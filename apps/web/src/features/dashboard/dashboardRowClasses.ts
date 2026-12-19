/** Class names of the list rows inside the dashboard tiles (mockup `.arow`); data only. */

/** The list: no bullets, no margins. */
export const DASHBOARD_LIST_CLASSES = 'm-0 list-none p-0';

/** One row: hairline under it, 11px above and below; the first has no top padding, the last no edge. */
export const DASHBOARD_ROW_CLASSES =
  'flex items-center gap-[12px] border-0 border-b border-solid border-pc-hair py-[11px] text-[14.5px] first:pt-0 last:border-b-0 last:pb-0';

/** The avatar column is dropped on phones. */
export const DASHBOARD_ROW_AVATAR_CLASSES = 'max-[640px]:hidden';

/** The name and the line under it; shrinks and truncates instead of widening the row. */
export const DASHBOARD_ROW_TEXT_CLASSES = 'flex min-w-0 flex-1 flex-col';

/** The name's place (outer span): medium weight; the cut is made by the inner `bdi`. */
export const DASHBOARD_ROW_NAME_CLASSES = 'block min-w-0 font-medium text-pc-plum';

/**
 * The name's text (inner `bdi`): one line, cut at its own end whatever its direction; as wide as
 * its text, so a short name stays at the start of the page.
 */
export const DASHBOARD_ROW_NAME_TEXT_CLASSES = 'block w-fit max-w-full truncate';

/** The quiet line under a name: one line, cut with an ellipsis (the phone number, the age). */
export const DASHBOARD_ROW_LINE_CLASSES = 'block min-w-0 truncate text-[13.5px] text-pc-quiet';

/** A quiet line that says something: it wraps instead of being cut. */
export const DASHBOARD_ROW_WRAP_LINE_CLASSES = 'block min-w-0 text-[13.5px] text-pc-quiet';
