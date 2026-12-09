# Data Model: Calendar Redesign (016)

**Feature**: `016-calendar-redesign` | **Date**: 2026-12-08

No database, API or stored-data change (FR-002). The "entities" here are the display model of the calendar (view kinds, calendar items, the block tiers), the tokens and building blocks 016 adds, the messages and the deletions. Values come from the approved mockup (`apps/web/.impeccable/mocks/round5/src/app.css`, `.calendar` section and `.phone` rules; `build_round5.py` `event()`, `month_grid()`, `month_phone()`, `agenda()`). Where the spec and the mockup disagree, the spec wins (plan.md lists each case).

---

## 1. Tokens added

`apps/web/src/styles/design-system/plum-crimson.css` (`:root`) and `apps/web/tailwind.config.ts`. Nothing 014 or 015 defined changes.

| CSS variable | Value | Tailwind | Role |
|---|---|---|---|
| `--pc-cal-hour` | `64px` | (used in the vendor stylesheet) | height of one hour row: 64px; phones 88px (T063), set on `.fc` in the vendor stylesheet (research R4) |
| `--pc-cal-today` | `#fafdfd` | `pc-cal-today` | ground of today's column (mockup `.gc.today`) |
| `--pc-cal-off` | `#fafafb` | `pc-cal-off` | ground of Saturday's column (mockup `.gc.off`) |
| `--pc-shadow-dialog` | `0 0 0 1px rgb(17 24 39 / 0.06), 0 10px 24px rgb(17 24 39 / 0.12), 0 32px 70px -20px rgb(17 24 39 / 0.45)` | `shadow-pc-dialog` | dialog and sheet (mockup `.dlg`) |
| `--pc-shadow-fab` | `0 2px 4px rgb(17 24 39 / 0.12), 0 10px 22px -8px rgb(17 24 39 / 0.45)` | `shadow-pc-fab` | phone floating button (mockup `.fabp`) |

Tailwind `borderRadius` addition: `pc-3xl` 18px (the sheet's top corners). Keyframes and animations: `pc-dialog-in` (opacity 0 → 1, 150ms `ease-pc`), `pc-sheet-in` (translateY 24px → 0 with fade, 200ms `ease-pc`). Every use pairs `motion-reduce:animate-none` (FR-028).

Used from 015 unchanged: `pc-ground`, `pc-hair`, `pc-line`, `pc-field`, `pc-fill`, `pc-fill-2`, `pc-quiet`, `pc-body`, `pc-plum`, `pc-nav`, `pc-teal`, `pc-teal-ink`, `pc-teal-soft`, `pc-crimson`, `pc-overlay`, `pc-warn` / `pc-warn-bg`, `pc-err` / `pc-err-bg`, the five `pc-status-*`, the eight `pc-tint-*`, `shadow-pc-pop`, `rounded-pc-*`, `font-pc`, `.pc-ui`.

---

## 2. Display model

### 2.1 View kind (research R1)

```ts
// packages/utils/src/calendar/calendarView.ts
export type CalendarViewKind = 'day' | 'week' | 'month' | 'threeDay' | 'list';
export function calendarViewsFor(isPhone: boolean): readonly CalendarViewKind[];
//   tablet/computer: ['day', 'week', 'month']; phone: ['day', 'threeDay', 'list', 'month']
export function defaultCalendarView(isPhone: boolean): CalendarViewKind; // 'day' on phones, 'week' otherwise
export function fullCalendarViewName(kind: CalendarViewKind): string;
//   day → 'timeGridDay', week → 'timeGridWeek', threeDay → 'timeGridThreeDay',
//   list → 'timeGridWeek', month → 'dayGridMonth'
export function adaptCalendarView(kind: CalendarViewKind, isPhone: boolean): CalendarViewKind;
//   to phone: week → list; to tablet/computer: list → week, threeDay → week; day, month unchanged
```

| Kind | Phone (≤ 640px) | Tablet / computer | FullCalendar | What is drawn |
|---|---|---|---|---|
| `day` | yes (default) | yes | `timeGridDay` | one column; Day at a glance panel on tablet/computer |
| `week` | no | yes (default) | `timeGridWeek` | seven columns |
| `month` | yes | yes | `dayGridMonth` | tablet/computer: FullCalendar month grid with chips; phone: `CalendarMonthDots` + day list, FullCalendar hidden |
| `threeDay` | yes | no | `timeGridThreeDay` | three columns |
| `list` | yes | no | `timeGridWeek` (hidden) | `CalendarAgendaView` |

### 2.2 Calendar item (research R6)

```ts
// packages/utils/src/calendar/calendarItems.ts
export type CalendarItem = {
  readonly id: string;
  readonly start: string;        // ISO
  readonly end: string;          // ISO
  readonly durationMin: number;
  readonly patientName: string;  // '—' when missing (as today)
  readonly treatmentName: string; // '' when the type is unknown (as today)
  readonly colorHex: string;     // '' when the type is unknown → neutral tint
  readonly status: AppointmentStatus;
  readonly isCancelled: boolean;
};
export function toCalendarItems(
  appointments: readonly schemas.AppointmentResponse[],
  treatmentTypes: readonly schemas.TreatmentTypeResponse[],
): CalendarItem[];
```

It is a `type` (not an `interface`) so it satisfies `groupEventsByDay`'s index-signature constraint. FullCalendar receives `{ id, start, end, title: treatmentName }` only.

### 2.3 Block tier (research R4, FR-010)

```ts
// packages/utils/src/calendar/blockTier.ts
export type AppointmentBlockTier = 'short' | 'compact' | 'full';
export function appointmentBlockTier(durationMin: number): AppointmentBlockTier;
//   < 30 → 'short'; 30–44 → 'compact'; ≥ 45 → 'full'
```

| Tier | Line 1 | Line 2 | Give-way when narrow (first → second) |
|---|---|---|---|
| `short` | patient name, treatment name | — | treatment name |
| `compact` | patient name, treatment name … time range, status dot | — | treatment → time range |
| `full` | patient name | treatment · time range … status dot | treatment → time range |

The patient name never gives way and truncates with an ellipsis. The status dot never gives way in `compact` and `full`. Width give-way (set by T031). Mechanism: the block root is an inline-size container (`[container-type:inline-size]`), and Tailwind 3.4 arbitrary at-rule variants (`[@container_(max-width:Npx)]:hidden`) hide the parts; a one-off compile of `globals.css` confirmed that the three rules are emitted (as `@container (max-width:Npx)`), so nothing was added to `fullcalendar.css`. The widths are the block's own width (the root has no padding; the padding sits on an inner wrapper). The patient name never hides and keeps the room it needs; the treatment gives way first, then the time. Because English 12-hour times ("02:30 PM – 03:00 PM", about 124px) are wider than Hebrew 24-hour ones ("09:30 – 10:00", about 80px), the time-dependent thresholds have a left-to-right and a right-to-left value (`ltr:` / `rtl:` variants; `<html dir>` always follows the language). Hidden when the block is narrower than:

| Part | Tier | English (ltr) | Hebrew (rtl) |
|---|---|---|---|
| Treatment name | `short` | 148px | 148px |
| Treatment name | `compact` | 272px | 230px |
| Time range | `compact` | no threshold: content-driven (below) | no threshold |
| Time range | `full` | 154px | 96px |
| Treatment name (and its " · ") | `full` | 210px | 168px |

`compact` mechanism (content-driven, because a fixed width cannot know the name's length): the dot sits outside, always at the end. Name, treatment and time are in one `flex flex-wrap` row exactly one line high (17px) with `overflow-hidden`. The name comes first and truncates with an ellipsis when alone; the time is `shrink-0` with `ms-auto`. When the time does not fit beside the name it wraps onto the clipped second line, so it shows exactly when it fits. The treatment keeps its container threshold (above) so that it gives way before the time and never pushes the time out of the line; a treatment that is very long can still wrap with the time at the narrow end of its range.

`full` thresholds keep the whole time range on line 2 (the treatment is shortened with an ellipsis before it is hidden). Consequences at the anchors: the phone 3-day view at 390px (blocks about 106px, Hebrew) hides the treatment in every tier; its `compact` time shows only if it fits beside the name, and `full` keeps its time. The Day view and wide blocks show everything. Two appointments side by side give way fully.

### 2.4 Month helpers (research R3)

```ts
// packages/utils/src/calendar/monthGrid.ts
export function monthGridDays(rangeStart: Date, rangeEnd: Date): Date[];           // every day in [start, end)
export function isInMonth(day: Date, monthStart: Date, monthEnd: Date): boolean;   // [monthStart, monthEnd)
export function initialMonthSelection(monthStart: Date, monthEnd: Date, today: Date): Date; // today if inside, else monthStart
```

### 2.5 Save errors (research R10)

```ts
// packages/utils/src/appointment/saveError.ts
export type AppointmentSaveError =
  | { readonly kind: 'overlap' }
  | { readonly kind: 'seriesOverlap'; readonly clashAt: string } // ISO from the server message
  | { readonly kind: 'other' };
export function classifyAppointmentSaveError(input: {
  readonly status: number | null;
  readonly message: string | null;
}): AppointmentSaveError;
```

### 2.6 Date and time fields (research R8)

```ts
// packages/utils/src/date/datetimeLocal.ts (added beside the existing helpers)
export function splitDatetimeLocal(value: string): { date: string; time: string }; // 'YYYY-MM-DDTHH:mm' → parts; '' → both ''
export function joinDatetimeLocal(date: string, time: string): string;              // parts → 'YYYY-MM-DDTHH:mm'; '' if either is empty
```

The form schema replaces `startsAt` with `startDate` (required) and `startTime` (required), with today's English message for the start ("Start time is required") on whichever is empty; `onValid` joins them and calls `datetimeLocalToIso` as today. The values handed to `onSubmit` are unchanged.

---

### 2.7 Small helpers added for 016 review fixes

```ts
// packages/utils/src/calendar/dayGlance.ts (changed)
export function countActiveVisits(items: readonly { readonly isCancelled: boolean }[]): number; // was: reads extendedProps.status
// packages/utils/src/date/ (new, beside datetimeLocal)
export function normalizeOptionalDate(value: string | undefined): string | undefined;   // '' → undefined, else unchanged
// packages/utils/src/calendar/formatAgendaDay.ts (added with the Month, T053)
export function formatCalendarWeekdayNarrow(date: Date, locale: string): string;         // "M" / Hebrew letter: the phone Month's weekday initials
// packages/utils/src/calendar/formatAgendaDay.ts (added by T067)
export function formatCalendarFullDate(date: Date, locale: string): string;              // "Thursday, September 3": accessible name and hover text of a Month day number
// packages/utils/src/date/datetimeLocal.ts (added with the Month, T053)
export function toLocalDateValue(date: Date): string;                                    // local day as YYYY-MM-DD (not the UTC day): keys and data-date
// packages/utils/src/date/display.ts (added with the Month, T048)
export function formatTimeOfDay(iso: string, locale: string): string;                    // one clock time in the locale's own hour cycle ("02:30 PM" in English)
```

`formatTimeOfDay` sits next to `formatClock` on purpose: `formatClock` forces 24-hour time (list rows, the now-label), while `formatTimeOfDay` follows the locale's hour cycle exactly as `formatTimeRange` does, so the Month chip's time matches the block's range in the same language.

---

## 3. Components

### 3.1 New building blocks (`apps/web/src/components/ui/`, research R7)

One component per file, Tailwind + `pc` tokens, no inline style except `tintStyle` (§3.4). States per FR-001 / 015 FR-017: default, hover, focus (`.pc-ui` ring), pressed, disabled where relevant.

| Block | Props | Look (mockup) |
|---|---|---|
| `Dialog/Dialog.tsx` | `variant: 'center' \| 'fullscreen' \| 'sheet'`, `width?: 'md' \| 'sm'` (520 / 440px, `center` only), `labelledBy: string`, `onClose: () => void`, `children`, rest → `<dialog>` | `center`: radius 14px, `shadow-pc-dialog`, backdrop `pc-overlay`, max height 90vh with the body scrolling; `fullscreen`: whole viewport, white; `sheet`: bottom, full width, radius 18px top, 38×4px `pc-line` grab bar, max height 85vh. Behaviour in contracts §4. |
| `SegmentedControl/SegmentedControl.tsx` | `label: string` (group name), `options: readonly { value, label, disabled?, rest attributes (data-cy) }[]`, `value`, `onChange`, `fullWidth?`, `size?: 'md' \| 'phone'` | track `pc-fill`, radius 8px, padding 3px; option 13.5px `pc-nav`; current option white, `pc-plum`, weight 500, `shadow-pc-chip`; phone height 36px, options share the width |
| `SelectField/SelectField.tsx` | `id`, `label`, `error?`, `leading?: ReactNode` (the colour mark), native select attributes, `ref` | `TextField` look; chevron (`down` icon) at the end; `appearance-none` |
| `TextAreaField/TextAreaField.tsx` | `id`, `label`, `hint?` (e.g. "(optional)", shown after the label in `pc-quiet`), `error?`, native textarea attributes, `ref` | `TextField` look, min height 88px, `resize-y` |
| `Checkbox/Checkbox.tsx` | `id`, `label`, native checkbox attributes, `ref` | 18px box radius 5px, 1px inset `pc-field`; checked: `pc-teal` ground with white `check` icon; row 44px on phones |
| `StatusDot/StatusDot.tsx` | `status: AppointmentStatus`, `label: string`, `showLabel?: boolean`, `ring?: boolean` | 8px dot `bg-pc-status-*` (map exhaustive over the status union); `ring` adds a 1.5px ring in `var(--tint-bg)`; without `showLabel` the label is the dot's `aria-label` (`role="img"`), with it the label is visible text after the dot |
| `TintSwatch/TintSwatch.tsx` | `colorHex: string`, `size?: 12 \| 14` | square radius 3px in the treatment's foreground colour (through `tintStyle`) |
| `Fab/Fab.tsx` | `aria-label` (required), `onClick`, `icon: IconName`, rest | 54px circle `pc-teal`, white icon 24px, `shadow-pc-fab`, fixed at the end side, 18px above the bottom; hover `pc-teal-ink` |

### 3.2 Existing 015 blocks extended

| Block | Change |
|---|---|
| `TextField` | `type` adds `'date' \| 'time' \| 'number'`; for `date` / `time` the native picker indicator is kept and the value is shown with tabular numbers |
| `InlineMessage` | `kind` adds `'warning'`: `pc-warn-bg` ground, `pc-warn` text, `alert` icon, `role="alert"` |
| `Icon` / `iconPaths.ts` | adds `plus`, `right`, `left`, `down`, `clock`, `pencil`, `out` (paths copied from `ICONS` in `build_round5.py`) |

### 3.3 Calendar and appointment components

| File | New / changed | Role |
|---|---|---|
| `app/[locale]/(app)/calendar/CalendarPageClient.tsx` | changed | page frame (R11); fetches; `toCalendarItems`; appointment map; dialog state; mutations with `mutateAsync`; refusals (R10) |
| `app/[locale]/(app)/calendar/loading.tsx` | changed | the skeleton in the new look (white box on `pc-ground`, `pc-fill` bars, `motion-reduce` no pulse) |
| `features/calendar/components/CalendarView/CalendarView.tsx` | changed | view kind state (R1), FullCalendar options (R2, R4, R15), toolbar, phone switch row, hidden calendar for List / phone Month, Day at a glance, FAB |
| `features/calendar/components/CalendarViewToolbar/CalendarViewToolbar.tsx` | changed | R11 |
| `features/calendar/components/CalendarEventBlock/CalendarEventBlock.tsx` | changed | R4; props `item: CalendarItem`, `locale` |
| `features/calendar/components/CalendarMonthChip/CalendarMonthChip.tsx` | new | R2: patient name + start time, tint, cancelled muted; `data-cy="calendar-month-chip"` |
| `features/calendar/components/CalendarMonthDots/CalendarMonthDots.tsx` | new | R3: phone month grid |
| `features/calendar/components/CalendarMonthDayList/CalendarMonthDayList.tsx` | new | R3: the selected day's heading and rows |
| `features/calendar/components/AppointmentListRow/AppointmentListRow.tsx` | new | R14 |
| `features/calendar/components/CalendarAgendaView/CalendarAgendaView.tsx` | changed | List restyled with `AppointmentListRow` |
| `features/calendar/components/CalendarDayGlance/CalendarDayGlance.tsx` | changed | R13 |
| `features/calendar/components/CalendarColumnHeader/CalendarColumnHeader.tsx` | changed | weekday 13px `pc-quiet`, date 21px 600 (18px on phones); today `pc-teal-ink` |
| `apps/web/src/lib/tintStyle.ts` | new | `tintStyle(tint): CSSProperties` → `{ '--tint-bg', '--tint-fg' }` |
| `apps/web/src/types/css-custom-properties.d.ts` | new | augments React `CSSProperties` with `'--tint-bg'?` and `'--tint-fg'?` |
| `features/appointments/components/AppointmentModal/AppointmentModal.tsx` | changed | R8 |
| `features/appointments/components/AppointmentNewPatientForm/AppointmentNewPatientForm.tsx` | new | R8 |
| `features/appointments/components/AppointmentDetailsModal/AppointmentDetailsModal.tsx` | changed | R9 |
| `features/appointments/components/AppointmentStatusControl/AppointmentStatusControl.tsx` | changed | R9: `SegmentedControl` or phone chips; hooks kept |
| `features/appointments/components/PatientPicker/PatientPicker.tsx` | changed | classes only (field + menu look); behaviour and hooks unchanged |
| `features/appointments/components/PatientInitials/PatientInitials.tsx` | new | 40px (sheet 44px) circle on the treatment tint with `fullNameInitials` |
| `features/appointments/lib/readApiError.ts` | new | unknown → `{ status, message }` (R10) |
| `features/dashboard/components/DashboardHero.tsx` | changed (handler only) | `mutateAsync` in the promise the dialog awaits (R10) |
| `features/patients/components/PatientForm/PatientForm.tsx` | changed | `compact` prop removed (R8, R17) |
| `styles/vendor/fullcalendar.css` | rewritten | R12 |
| `styles/tokens.css` | changed | deletions of R17; `--page-height: calc(100dvh - var(--pc-header-h))` |

### 3.4 Sizes (mockup)

| Thing | Tablet / computer | Phone (≤ 640px) |
|---|---|---|
| Page padding around the calendar box | 18px top, 24px sides and bottom | 0 |
| Calendar box | white, radius 12px, 1px `pc-hair` | no radius, no edge |
| Toolbar | padding 14/18px, gap 12px; title 22px weight 600 `pc-plum`; subtitle 13px `pc-quiet` | padding 12/14px, gap 8px; title 18px; switch row 36px |
| Hour row | 64px | 88px (T063) |
| Time gutter | 64px, labels 12.5px | 48px, labels 12px |
| Column header | weekday 13px, date 21px 600; padding 10/12/9px | date 18px; padding 8/8/7px |
| Block | radius 7px, padding 5/9px (`compact`/`short`: 0/9px), name 13.5px 600, line 2 12.5px; 1px gap from slot lines; inset 4px from the column edges | name 13px; padding-inline 7/6px |
| Month cell | min 124px tall when the window allows (scrolls inside otherwise), padding 8/8/10px, gap 4px; number 14px 500; today number 26px teal circle | — |
| Month chip | padding 3/7px, radius 5px, 12.5px; time 12px at the end | — |
| Phone month cell | — | 54px tall, number in a 28px circle (today teal, selected 1.5px inset teal ring), dots 6px, gap 3px |
| List row | — | margin 0/12px 8px, padding 10/12px, radius 9px; time column 54px 13px; name 600; second line 13px |
| Dialog | `center` 520px (details 440px); header 18/22/0 padding, title 18px; body 16/22/20px, gap 14px; footer 14/22px with a `pc-hair` top edge | `fullscreen` top bar 60px with a `pc-hair` bottom edge, body padding 16px gap 14px; `sheet` padding 8/16/20px gap 14px |
| Field row | date / time / duration in one row (1.3fr 1fr 1fr) | date full width; time and duration in a row of two |
| FAB | — | 54px, end 16px, bottom 18px |

---

## 4. Test hooks

The full before / after list is contracts/ui-contract.md §5. Summary of what moves:

- `calendar-view-day`, `calendar-view-week`: the Day and Week options of the switch. Week exists on tablet and computer only; on phones its role (showing the week) is played by the List and "3 days" options, which keep `calendar-weekmode-agenda` and `calendar-weekmode-columns`.
- `open-create-appointment`: the toolbar button on tablet and computer, the FAB on phones (only one is rendered).
- `appointment-status-control`, `status-btn-*`: in the details dialog (they leave the edit dialog, spec Assumptions).
- `appointment-starts-at`: the date input; new `appointment-start-time` for the time input.
- `appointment-modal-submit`: the footer Save on tablet / computer, the top-bar Save on phones. `appointment-modal-cancel`: the footer Cancel on tablet / computer (phones have Close only, `appointment-modal-close`).
- `patient-form-submit`: the new-patient Save (footer on tablet / computer, top bar on phones).

New: `calendar-view-month`, `calendar-month-chip`, `calendar-month-dots`, `calendar-month-day`, `calendar-month-day-list`, `calendar-month-day-event`, `appointment-start-time`, `appointment-save-error`. The "3 days" option needs no new hook (it keeps `calendar-weekmode-columns`), and the FAB needs none (it carries `open-create-appointment`).

---

## 5. Messages (`apps/web/messages/{he,en}.json`)

Both files keep the same key set. ✔ = Hebrew from the approved mockup; ✚ = new Hebrew written in planning, approved by the owner on the finished page; ✎ = English approved on the finished page (FR-026). No existing value changes.

### 5.1 Added

| Key | Hebrew | English |
|---|---|---|
| `calendar.monthView` | חודש ✔ | Month ✎ |
| `calendar.threeDayView` | 3 ימים ✔ | 3 days ✎ |
| `calendar.viewSwitchLabel` | תצוגה ✔ (the mockup's group label) | View ✎ |
| `calendar.subtitleThisMonth` | החודש ✚ | This month ✎ |
| `calendar.blockLabel` | `{patient}, {treatment}, {time}, {status}` (no words) | same |
| `calendar.monthDayLabel` | `{date}, {count, plural, =0 {אין פגישות} one {פגישה אחת} other {# פגישות}}` ✚ | `{date}, {count, plural, =0 {no appointments} one {# appointment} other {# appointments}}` ✎ |
| `appointments.field.date` | תאריך ✔ | Date ✎ |
| `appointments.field.optional` | (לא חובה) ✔ | (optional) ✎ |
| `appointments.errors.doubleBookingSeries` | יש פגישה חופפת ב־{date} בשעה {time}. ✚ | There is an overlapping appointment on {date} at {time}. ✎ |
| `appointments.errors.saveFailed` | השמירה נכשלה. נסו שוב. ✚ | Could not save. Please try again. ✎ |

The time field reuses `appointments.details.time` ("שעה" / "Time"). The overlap message for single appointments, moves and resizes reuses `appointments.errors.doubleBooking`. The List option reuses `calendar.agendaMode`, the Day option `calendar.dayView`, the Week option `calendar.weekView`, the FAB's label `calendar.newAppointment`. The mockup's "תור" wording is not used (FR-026: the product says "פגישה").

### 5.2 Deleted

| Key | Why |
|---|---|
| `calendar.columnsMode` | the old phone switch; "3 days" has its own text |
| `appointments.field.startsAt` | replaced by `field.date` and `details.time`, if a repository-wide search finds no other user |
| `appointments.details.title`, `appointments.details.duration` | the details dialog no longer shows them (title = patient name; duration is in the subtitle), if a search finds no other user |

### 5.3 Changed

| Key | Before | After |
|---|---|---|
| `calendar.agendaVisits` | he `ביקורים` / en `visits` (a bare word after the number, so one visit read "1 ביקורים" / "1 visits") | he `{count, plural, one {ביקור אחד} other {<num>#</num> ביקורים}}` / en `{count, plural, one {One visit} other {<num>#</num> visits}}`, rendered with `t.rich` so the number keeps its `tabular-nums` span; one visit is written as a word, with no digit. Owner decision O4, 2026-12-09 (wording revised the same day: "ביקור אחד" instead of "1 ביקור") |

---

## 6. Deletions (FR-031)

research.md R17 is the list. Each deletion is preceded by a repository-wide search.
