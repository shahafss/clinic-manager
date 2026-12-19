/** Class names of the dashboard frame and grid (research R1, contracts §1.3); data only. */

/** The page root: ground, height and the paddings the patients pages use. */
export const DASHBOARD_PAGE_CLASSES =
  'pc-ui min-h-[var(--page-height)] bg-pc-ground px-[16px] pb-[28px] pt-[18px] font-pc min-[641px]:px-[24px] min-[641px]:pb-[56px] min-[641px]:pt-[28px] min-[1024px]:px-[40px]';

/** The centred inner column, 1280px at most. */
export const DASHBOARD_INNER_CLASSES = 'mx-auto w-full max-w-[1280px]';

/** One column below 1024px, two (2 : 1) from 1024px. */
export const DASHBOARD_GRID_CLASSES =
  'grid grid-cols-1 gap-[18px] lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:items-start';

/** The two row-1 stacks: their tiles join the single column below 1024px. */
export const DASHBOARD_STACK_CLASSES = 'contents lg:flex lg:flex-col lg:gap-[18px]';

/** The two number tiles side by side. */
export const DASHBOARD_NUMBER_ROW_CLASSES = 'grid grid-cols-2 gap-[18px]';

/** Each tile's place below 1024px (the phone order, FR-031). */
export const DASHBOARD_TILE_ORDER = {
  agenda: 'max-[1023px]:order-1',
  attention: 'max-[1023px]:order-2',
  numbers: 'max-[1023px]:order-3',
  mix: 'max-[1023px]:order-4',
  followUps: 'max-[1023px]:order-5',
  birthdays: 'max-[1023px]:order-6',
  activity: 'max-[1023px]:order-7',
  revenue: 'max-[1023px]:order-8',
} as const;
