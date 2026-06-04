# Research — Calendar UX (Feature 004)

All decisions resolve the brief's three issues (1-row-per-hour grid, mobile readability,
desktop/mobile alignment) within the existing **FullCalendar `timeGridPlugin` 6.1.20** stack,
Heartwood tokens, and CSS Modules.

## D1 — How to get one visible row per hour _and_ keep sub-hour precision

- **Decision**: `slotDuration="01:00:00"` + `slotLabelInterval="01:00:00"` for a single
  labelled row per hour; `snapDuration="00:15:00"` to retain 15-minute drag/resize/select
  precision.
- **Rationale**: The perceived "dead row" is FullCalendar's default `slotDuration` of 30 min,
  which renders an unlabelled minor row under each hour. Raising `slotDuration` to 1h removes
  the second row. `snapDuration` is independent of slot rendering, so precision is preserved
  without any visual subdivision — this satisfies "appropriate subdivisions if needed" without
  reintroducing the dead row.
- **Alternatives**: (a) Keep 30-min slots and CSS-hide the minor line — fragile, still wastes
  vertical space, and the half-hour line is structural to FC's layout. (b) 15-min slots —
  even more rows, worse on mobile. Rejected.

## D2 — Mobile default view

- **Decision**: Default to `timeGridDay` on `≤640px`, `timeGridWeek` above, via a `useIsMobile()`
  matchMedia hook; keep the Week/Day toggle on both.
- **Rationale**: Seven ~45px columns on a 390px phone make any in-block text unreadable. A
  single full-width day column is the dominant readability win and matches Google Calendar's
  mobile behaviour.
- **Alternatives**: Horizontal scroll of a 7-day grid (poor touch UX); a bespoke agenda/list
  view (larger build, diverges from the "same grid" mandate). Deferred.

## D3 — Status indicator on narrow columns

- **Decision**: Render both a text pill (`.badge`) and a dot (`.badgeDot`); switch between them
  with a **CSS container query** (`container-type: inline-size` on the event block) keyed off
  the _block's_ width, not the viewport.
- **Rationale**: Week view can be narrow even on desktop; a container query reacts to actual
  column width so the dot appears whenever the pill would not fit — no JS measurement, no
  second component, SSR-safe.
- **Alternatives**: viewport `@media` only (wrong for narrow desktop week columns); JS
  `ResizeObserver` width branch (adds state + a render path, violates "keep it simple").

## D4 — Overlapping appointments

- **Decision**: `slotEventOverlap={false}` (side-by-side sub-columns) + `eventMaxStack={2}` on
  mobile (unlimited desktop) + `moreLinkClick="popover"` for a themed "+N more".
- **Rationale**: Beyond two concurrent events, sub-columns become unreadable slivers on a phone;
  capping the stack and offloading the rest to a tap-to-open popover keeps every visible block
  legible. FullCalendar provides this natively.
- **Alternatives**: Unlimited stacking (unreadable); custom collision layout (reinvents FC).

## D5 — Token migration without breakage

- **Decision**: Introduce `--calendar-hour-height`, `--calendar-event-title-size`, etc.; keep
  `--calendar-slot-height` and `--calendar-event-font-size` as **aliases** pointing at the new
  tokens for one release, then remove.
- **Rationale**: `--calendar-slot-height` is semantically wrong once a slot == an hour. Aliasing
  avoids a flag-day rename and keeps any other consumer working. stylelint still passes (values
  remain tokens).
- **Alternatives**: Hard rename now (riskier, no benefit); keep the misleading name (confusing).

## D6 — Fixed-height body vs taller rows

- **Decision**: `expandRows={true}`; keep `CalendarPageClient .page { height: 100vh; overflow:
hidden }`; rely on FC's internal scroll pinned by the existing `currentScrollTime`.
- **Rationale**: With one taller row per hour the full 24h grid exceeds the viewport;
  `expandRows` fills short ranges without dangling empty space, and FC's internal scroller +
  scroll-to-now keep the relevant hours in view.

## D7 — Reducing `extendedProps` casts (Principle II)

- **Decision**: Where cheap, replace `event.extendedProps['x'] as T` reads with a small typed
  accessor / narrowing guard; leave genuinely dynamic reads narrowed at the boundary. No new
  `any`, no new casts introduced by this work.
- **Rationale**: Constitution forbids `any` and discourages casting. FC types `extendedProps`
  as `Dictionary`, so some narrowing is unavoidable at that boundary; we minimise rather than
  expand it. Out-of-scope to fully re-type FC's event model.

## D8 — Accessibility of the dot

- **Decision**: The status dot carries `aria-label` with the localised status text
  (`calendar.statusDotLabel`); the "+N more" link uses FC's accessible popover; axe checks
  extended to both.
- **Rationale**: Replacing text with color must not drop the semantic for screen readers or
  color-blind users (the dot keeps the status hue _and_ a label).
