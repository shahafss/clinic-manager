# Phase 0 Research — Calendar Redesign

Resolves every unknown before design. The **Token Map** (§1) is the critical
deliverable enforcing "no arbitrary hex / standalone colors."

---

## Decision 1 — Token Map (reference value → Heartwood token)

**Decision**: Every style extracted from `cal-core.jsx` / `cal-views.jsx` is
re-expressed as a Tailwind utility backed by a CSS custom property declared in
`apps/web/src/styles/design-system/*.css`. The prototype already authored against
the **same token names** (`var(--surface)`, `var(--terra)`, `var(--line)`, …),
so most mappings are 1:1 — the work is translating `style={{}}` / CSS vars into
Tailwind utilities and snapping the few literal px values to the nearest token.

### 1a. Colors / surfaces

| Reference (CSS var or literal) | Token | Tailwind utility |
| --- | --- | --- |
| `var(--surface)` | `--surface` | `bg-surface` / `text-surface` |
| `var(--surface-2)` | `--surface-2` | `bg-surface-2` |
| `var(--surface-3)` | `--surface-3` | `bg-surface-3` |
| `var(--canvas)` | `--canvas` | `bg-canvas` |
| `var(--ink)` | `--ink` | `text-ink` |
| `var(--ink-2)` | `--ink-2` | `text-ink-2` |
| `var(--ink-3)` | `--ink-3` | `text-ink-3` |
| `var(--line)` | `--line` | `border-line` |
| `var(--line-2)` | `--line-2` | `border-line-2` |
| `var(--terra)` | `--terra` | `bg-terra` / `text-terra` |
| `var(--terra-700)` | `--terra-700` | `bg-terra-700` / `text-terra-700` |
| `var(--terra-soft)` | `--terra-soft` | `bg-terra-soft` |
| `#fff` (text/icon on terra fill) | — | `text-white` (legitimate white, not a palette color) |
| `color-mix(in srgb, var(--terra) 4%, …)` today tint | terra-derived | today highlight → **`bg-terra-soft`** (utility) or token-derived `color-mix` in `fullcalendar.css` |
| `color-mix(in srgb, var(--terra) 30%, transparent)` faint now line | terra-derived | CSS only (`fullcalendar.css`), `color-mix(var(--terra)…)` — token-derived, compliant |
| weekend shade `color-mix(--surface-2 60%, --surface)` | surface-derived | `fullcalendar.css` weekend selector, token-derived |

> **Rule:** `color-mix(... var(--token) ...)` is **token-derived**, not an
> arbitrary hex — permitted in the shared `fullcalendar.css` where Tailwind
> utilities cannot reach FC's internal DOM. Component markup uses utilities.

### 1b. Per-event treatment color (the one dynamic exception)

The event's `colorHex` comes from `treatmentType.colorHex` (runtime data). It is
**not** a design token and is rendered via `style={{}}` — as the current code
already does. The prototype tints it (`tint(c,15%)` = `color-mix(in srgb, c 15%,
var(--surface))`) for the block fill and uses the solid color for the accent
stripe. We reproduce this with a tested util (`tintTreatmentColor`) producing the
`color-mix` string; markup applies it via inline `style` for fill + stripe only.

### 1c. Type scale (prototype px → token)

| Reference px | Token | Utility |
| --- | --- | --- |
| 24 (desktop title) | `--text-xl` (24) | `text-xl` |
| 20 (md title) / 18 | `--text-lg` (18) | `text-lg` |
| 17 (compact title) | `--text-md` (15) → use `text-lg` for title prominence | `text-lg` |
| 15 | `--text-md` (15) | `text-md` |
| 13 / 13.5 | `--text-sm` (12.5) | `text-sm` |
| 11.5 / 12 / 12.5 | `--text-xs` (11.5) | `text-xs` |
| 10.5 / 11 | `--text-2xs` (10.5) | `text-2xs` |
| weight 700 | `--weight-bold` | `font-bold` |
| weight 600 | `--weight-semibold` | `font-semibold` |
| display font (`.display`, `.cm-num`) | `--font-display` | `font-display` (+ existing `.cm-num` util for tabular nums) |
| `letterSpacing:-0.02em` | `--tracking-tight` | `tracking-tight` |
| `textTransform:uppercase` + `.05em` (day labels) | `--tracking-wide`/`widest` | `uppercase tracking-wide` |

### 1d. Spacing (px → nearest space token)

| Reference px | Token | Utility |
| --- | --- | --- |
| 4 | `--space-1` | `1` (p-1/gap-1) |
| 8 | `--space-2` | `2` |
| 10 | `--space-3` | `3` |
| 12 / 14 | `--space-4` (12) | `4` |
| 16 | `--space-5` | `5` |
| 20 / 22 | `--space-6` (20) | `6` |
| 24 | `--space-7` | `7` |
| 28 | `--space-8` | `8` |
| 32 | `--space-9` | `9` |
| 40 | `--space-10` | `10` |

Toolbar padding `16px 22px` → `py-5 px-6`; compact `12px 14px` → `py-4 px-4`.
Gaps `6/8/10/16` → `gap-2 … gap-5`. (14 and 22 snap to 12 and 20 — visually
indistinguishable, keeps strict token purity.)

### 1e. Radii

| Reference | Token | Utility |
| --- | --- | --- |
| `var(--r-pill)` (buttons, toggles, day-number) | `--r-pill` | `rounded-pill` |
| `var(--r-md)` (cards, agenda rows) | `--r-md` (16) | `rounded-md` |
| `borderRadius: 12` (event block) | `--r-sm` (10) | `rounded-sm` |
| day-strip btn `14` | `--r-md` (16) | `rounded-md` |
| accent stripe `99`/`borderRadius:99` | `--r-pill` | `rounded-pill` |

### 1f. Shadows

| Reference | Token | Utility |
| --- | --- | --- |
| `var(--shadow-sm)` (active toggle) | `--shadow-sm` | `shadow-sm` |
| `var(--shadow-md)` (hover lift) | `--shadow-md` | `shadow-md` |
| add-btn glow `0 6px 16px color-mix(terra 36%)` | terra-derived | `shadow-md` (default); optional token-derived glow class in CSS. Not a new hex. |
| hover lift `translateY(-1/2px)` + shadow | — | reuse existing `.cm-lift` utility (already token-driven, reduced-motion-safe) |

**Rationale**: The prototype was authored _from_ Heartwood, so honoring the
tokens is a translation, not a redesign — guarantees visual fidelity **and**
token compliance simultaneously. Snapping the handful of off-scale px values
(14→12, 22→20, 12→10 radius) to the nearest token is imperceptible and keeps the
"no arbitrary value" rule absolute.

**Alternatives considered**: (a) Tailwind arbitrary values (`text-[13px]`,
`rounded-[12px]`) to match pixel-exactly — **rejected**, violates the explicit
"map to tokens, no arbitrary values" instruction. (b) Extending the token scale
with new sizes (14px, 22px) — **rejected**, pollutes the design system for one
screen.

---

## Decision 2 — Appointment status → token color

**Problem**: The current `CalendarEventBlock.STATUS_BG` uses raw Tailwind-grey
hex (`#6B7280`, `#3B82F6`, …) — off-palette and forbidden by §VII. The
prototype's authoritative `STATUS_COLORS` lives in `cal-data.js`, which is
**not included** in the reference bundle (only `Calendar.html`, `cal-core.jsx`,
`cal-views.jsx` were provided).

**Decision**: Replace `STATUS_BG` with a typed token map over the warm semantic
palette. Proposed (⚠️ flagged for user confirmation since the source file is
absent):

| `AppointmentStatus` | Meaning | Token | Var |
| --- | --- | --- | --- |
| `SCHEDULED` | planned, not yet confirmed | mist (cool balance) | `--mist` |
| `CONFIRMED` | confirmed | sage / status-ok | `--status-ok` |
| `COMPLETED` | done | clay (settled brown) | `--clay` |
| `CANCELLED` | cancelled | muted | `--ink-3` |
| `NO_SHOW` | missed | gold / status-warn | `--status-warn` |

Type: `Record<schemas.AppointmentStatus, string>` of CSS-var references — no
casts, exhaustive over the union.

**Rationale**: Uses only existing semantic tokens; distinct, warm, accessible on
the tinted block; cancelled reads as muted to match the prototype's faded
cancelled treatment (`opacity .62`, line-through).

**Alternatives**: Keep raw hex — rejected (§VII). Invent new status tokens —
rejected (no need; semantic set covers it). **Action:** confirm mapping with
user during `/speckit-tasks` or first task; trivially adjusted.

---

## Decision 3 — Event-block density without JS measurement

**Decision**: Reproduce the prototype's `tiny` (h<42) / `small` (h<60) tiers
with **CSS container-queries** on the event element (`container-type: size`),
not the prototype's JS pixel math. Short blocks hide the time/status row and
collapse the subtitle; the existing `@container (max-width: 8rem)` pill↔dot swap
stays. Lives in `fullcalendar.css` alongside the current container rules.

**Rationale**: Principle II forbids layout/measurement logic inside components.
FullCalendar sets the block's pixel height; querying it in CSS is declarative and
SSR-safe. No `ResizeObserver`, no re-render churn.

**Alternatives**: Port the JS `h<42` thresholds into the React component —
rejected (inline layout math = §II violation, extra renders).

---

## Decision 4 — Mobile week: Agenda ↔ Columns

**Decision**: Keep FullCalendar mounted in **both** modes as the navigation +
data-window engine (so `datesSet → useAppointmentList` is untouched). Toggle
swaps visibility only:

- **Columns** → FC `timeGridThreeDay`, visible (existing mobile grid).
- **Agenda** → FC `timeGridWeek` (mounted, visually `hidden`) so its 7-day
  `activeStart/activeEnd` drive the query; `CalendarAgendaView` paints on top,
  grouping the already-fetched `events` by day.

Toggle shows only when `isMobile && currentView==='week'`; default `agenda`.

**Rationale**: Satisfies "Keep the Logic" exactly — one source of truth for the
visible window and navigation; agenda is a pure presentation of the same data.

**Alternatives**: (a) Unmount FC and self-manage the week range in agenda mode —
rejected: duplicates FC's navigation/range logic and the `datesSet` contract,
high regression risk. (b) Render agenda from a separate query — rejected:
redundant fetch, cache-key drift.

---

## Decision 5 — Now-indicator styling

**Decision**: Theme FC's `nowIndicator` DOM in `fullcalendar.css`: the line in
`--terra` (already done), plus a terra dot via the `.fc-timegrid-now-indicator-
arrow` (restyled to a circle) and a faint full-width terra line. The prototype's
floating **time pill label** on the indicator is **dropped** — FC's gutter
already labels the axis and a custom pill would require overlay hacks on FC's
internals for marginal value.

**Rationale**: High-fidelity where FC exposes hooks; pragmatic where it doesn't.

**Alternatives**: Custom DOM injection for the pill — rejected (brittle vs. FC
internals, low value).

---

## Decision 6 — RTL discipline

**Decision**: All extracted layout uses **logical** Tailwind utilities
(`ms-*`/`me-*`/`ps-*`/`pe-*`/`text-start`/`text-end`/`start-*`/`end-*`) and FC's
own `direction={locale==='he'?'rtl':'ltr'}` stays. Prototype's physical
`left`/`right`/`marginLeft` are translated to logical equivalents.

**Rationale**: Calendar ships he (RTL) + en (LTR); the project already mandates
CSS logical properties (M7 i18n/RTL completed). Physical props would break RTL.

**Alternatives**: Ship LTR-only — rejected (RTL is a shipped requirement).
