# Phase 1 — Component Contracts (UI)

The "interface" this feature exposes is React component props + the FullCalendar
render contract + Cypress `data-cy` hooks. No HTTP/API contracts (UI-only).

---

## 1. `CalendarViewToolbar` (rebuilt)

```ts
interface CalendarViewToolbarProps {
  title: string;        // NEW — primary heading (FC view.title, e.g. "Jun 9 – 15")
  subtitle: string;     // NEW — secondary line (e.g. "This week" / "Today")
  isToday: boolean;     // NEW — drives Today-pill active (terra-soft) state
  currentView: 'week' | 'day';
  onToday: () => void;
  onPrev: () => void;
  onNext: () => void;
  onWeekView: () => void;
  onDayView: () => void;
  onNewAppointment?: () => void;
}
```

**Layout (prototype grammar, token-mapped, RTL-safe):**
- Title block: `title` in `font-display text-xl font-bold text-ink tracking-tight
  truncate`; `subtitle` in `text-xs font-semibold text-ink-3`.
- Nav cluster: two circular pill buttons (`rounded-pill border-line bg-surface
  text-ink-2`, ~38px) using `ChevronLeftIcon`/`ChevronRightIcon` (logical — they
  swap under RTL via FC direction, icons stay chevrons); Today pill
  (`rounded-pill`, active → `bg-terra-soft text-terra-700`, with `PinIcon`).
- Segmented Day/Week toggle: `rounded-pill bg-surface-3 border-line` track;
  active segment `bg-surface text-ink font-bold shadow-sm`, inactive
  `text-ink-3 font-semibold`.
- `+` button: circular `bg-terra text-white rounded-pill` with `PlusIcon`
  (existing `+` glyph replaced by icon).

**`data-cy` (preserve existing):** `calendar-today`, `calendar-nav-prev`,
`calendar-nav-next`, `calendar-view-week`, `calendar-view-day`,
`open-create-appointment`. **Add:** `calendar-toolbar-title`.

**Source of `title`/`subtitle`/`isToday`:** `CalendarView` reads
`calendarRef.getApi().view.title` and the active range inside `datesSet`,
passing them down. No date formatting inside the toolbar (Principle II).

---

## 2. `CalendarWeekModeToggle` (new)

```ts
interface CalendarWeekModeToggleProps {
  mode: 'agenda' | 'columns';
  onChange: (mode: 'agenda' | 'columns') => void;
}
```

Segmented control identical in styling to the Day/Week toggle. Rendered by
`CalendarView` **only when** `isMobile && currentView === 'week'`.
**`data-cy`:** `calendar-weekmode-agenda`, `calendar-weekmode-columns`.

---

## 3. `CalendarAgendaView` (new)

```ts
interface CalendarAgendaViewProps {
  events: EventInput[];           // already fetched for the visible week
  rangeStart: Date;               // FC activeStart
  rangeEnd: Date;                 // FC activeEnd
  locale: string;
  onEventClick: (id: string) => void; // opens the same view modal
}
```

Renders the prototype agenda: per-day header (terra underline + day-number pill
on today), then event cards (`rounded-md border-line bg-surface`, treatment
accent stripe, time range, duration, status chip, patient name, `type · room`).
Grouping via `groupEventsByDay` util (Principle II). Clicking a card calls
`onEventClick(id)`; `CalendarView` resolves the id to the appointment and invokes
the existing `onEventClick` path so the **same** modal logic runs.
**`data-cy`:** `calendar-agenda`, `calendar-agenda-day`, `calendar-agenda-event`.

---

## 4. `CalendarEventBlock` (re-skinned — same prop contract)

```ts
interface CalendarEventBlockProps { eventContent: EventContentArg; } // UNCHANGED
```

Reads the same `extendedProps` (`colorHex`, `status`, `patientName`, `title`).
**Render changes:**
- Container: `rounded-sm overflow-hidden` with inline `style` fill =
  `tintTreatmentColor(colorHex)` (token-derived `color-mix`); 1px border =
  tinted color; cancelled → `bg-surface-2 border-line-2 opacity-[.62]`.
- Accent stripe: thin `rounded-pill` bar, inline `style` background = solid
  `colorHex`.
- Text: patient `text-sm font-bold text-ink` (line-clamp 2; cancelled →
  `line-through text-ink-3`); subtitle `type · room` `text-xs font-semibold
  text-ink-2`; time row `text-2xs font-semibold text-ink-3` + status dot
  (`STATUS_TOKEN`).
- Density tiers + pill↔dot via container-queries in `fullcalendar.css`
  (`research.md` §3).

**`data-cy` (preserve):** `calendar-event-block`, `calendar-event-status`,
`calendar-event-status-dot`.

---

## 5. `CalendarView` (wiring — props UNCHANGED)

`CalendarViewProps` unchanged (still `events`, `locale`, `timeZone`, the five
callbacks, `onNewAppointment`). Internal additions:
- `weekMode` state + breakpoint gating; maps mode → FC view
  (`columns→timeGridThreeDay`, `agenda→timeGridWeek` hidden).
- Reads `view.title` / active range in `datesSet` to feed the toolbar; still
  forwards `arg` to the parent `onDatesSet` (query window contract unchanged).
- `eventContent` still `(arg) => <CalendarEventBlock eventContent={arg} />`.

---

## 6. New icons (`components/ui/icons/*`, existing convention)

`ChevronLeftIcon`, `ChevronRightIcon`, `PlusIcon`, `PinIcon` — `SVGProps` +
`size`, `stroke="currentColor"`, `aria-hidden`, paths from `cal-core.jsx`
`CAL_ICONS`. One component per file.
