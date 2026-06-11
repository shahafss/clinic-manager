# Phase 0 Research: CSS Modules → Tailwind Migration

## Decision 1 — Re-theme onto Heartwood tokens (not pixel-identical)

- **Decision**: Migrate every `className` to Tailwind utilities backed by the **Heartwood theme tokens** (from 006). Existing legacy `--color-*` values (primary blue `#2563eb`, etc.) are mapped to the nearest Heartwood token. **Minor color/px compromises are allowed** to land on a clean theme token instead of an arbitrary-value hack (per user direction).
- **Rationale**: User chose to unify on the design system in this pass. Re-theming is intentional, so the deliverable is "unified + behavior-preserving," not "pixel-identical."
- **Legacy → Heartwood color mapping (starting table; refine per component):**
  | Legacy token | Heartwood utility |
  |---|---|
  | `--color-bg` (#fff) | `bg-surface` / page `bg-canvas` |
  | `--color-surface` | `bg-surface-2` |
  | `--color-surface-hover` | `bg-surface-3` |
  | `--color-border` | `border-line` (or `border-line-2`) |
  | `--color-text` | `text-ink` |
  | `--color-text-muted` | `text-ink-2` / `text-ink-3` |
  | `--color-primary-500/600` (blue) | `bg-terra` / `hover:bg-terra-700` |
  | `--color-button-fg` | `text-surface` |
  | `--color-danger-*` | `text-status-alert` / `bg-status-alert` (or arbitrary if a true red must remain) |
  | `--color-focus` | `ring-terra` / `outline-terra` |
  | `--color-status-confirmed/…` | `status-ok` / `status-warn` / `status-alert` (already align) |
- **Alternatives considered**: _Preserve exact legacy colors via a `legacy` palette in the theme_ — rejected by the user in favor of re-theming now.

## Decision 2 — RTL: CSS logical properties → Tailwind logical utilities

- **Decision**: Map logical properties to Tailwind's logical utilities so Hebrew (`dir="rtl"`, set by `[locale]/layout.tsx`) keeps mirroring correctly.
  | CSS | Tailwind |
  |---|---|
  | `padding-inline-start/-end` | `ps-*` / `pe-*` |
  | `padding-inline` (both) | `ps-* pe-*` |
  | `margin-inline-start/-end` | `ms-*` / `me-*` |
  | `inset-inline-start/-end` | `start-*` / `end-*` |
  | `padding-block*` / `margin-block*` | `py-*` / `pt-*`/`pb-*` / `my-*` … (block axis = vertical; same in LTR/RTL) |
  | `border-block-end` | `border-b` |
  | `text-align: start/end` | `text-start` / `text-end` |
- **Rationale**: Tailwind 3.3+ ships these logical utilities; they respect the ancestor `dir`. This preserves M7's RTL behavior without physical `ml-/mr-/left-/right-` (which would break Hebrew).
- **Verification**: every migrated screen must be eyeballed in `he` — this is the top regression risk.
- **Alternatives considered**: physical utilities + a manual RTL flip — rejected (re-introduces the exact bug M7 fixed).

## Decision 3 — Breakpoints → exact `screens` + arbitrary variants

- **Decision**: Register the project's breakpoints in `tailwind.config.ts` `screens` and use `max-*`/arbitrary variants to reproduce the existing `@media` rules. Tailwind is min-width-first; the codebase uses mostly `max-width`, so use `max-sm`/`max-md`/`max-lg` (built-in max variants of default screens) and `max-[900px]:` / `max-[600px]:` / `min-[1025px]:` for the non-standard values. Snap near-standard values only where visually safe (e.g. `600px → sm` 640) — a permitted minor compromise.
  - Default-aligned: `640 → sm`, `768 → md`, `1024 → lg`.
  - Non-standard: `900px`, `600px`, `1025px (min)` → arbitrary variants (exact) unless snapping is confirmed safe.
- **Rationale**: exact breakpoint reproduction preserves responsive behavior; arbitrary variants avoid silent layout shifts.
- **Alternatives considered**: snapping everything to default screens — rejected where it would move a real breakpoint and change layout.

## Decision 4 — Component `@keyframes` → `tailwind.config.ts`

- **Decision**: Lift the 7 components' local `@keyframes` into `theme.extend.keyframes` + `theme.extend.animation`, expose as `animate-*` utilities. Reuse the existing `cm-rise`/`cm-fade`/`cm-pulse` animations (already in config) where a component's keyframe is equivalent. Keep `@media (prefers-reduced-motion: reduce)` behavior via the `motion-reduce:` variant.
- **Rationale**: Tailwind animations must be config-declared; consolidating keeps motion tokens in one place.
- **Alternatives considered**: leaving keyframes in a global CSS file — acceptable fallback for one-off complex sequences (e.g. parts of `HeroComposition`) if expressing them as a single `animate-*` is awkward; documented per-file.

## Decision 5 — FullCalendar `:global(.fc-*)` → dedicated global stylesheet

- **Decision**: Extract `CalendarView.module.css`'s `:global(.fc-*)` overrides into `apps/web/src/styles/vendor/fullcalendar.css` (a plain global CSS file), `@import`-ed once from `globals.css`. Migrate the app-owned parts of `CalendarView` (`.calendarBody` wrapper, etc.) to utilities, then delete `CalendarView.module.css`.
- **Rationale**: FullCalendar renders its own DOM; its internals can't take utility classes. Next.js only allows plain (global) CSS imports from the root layout / globals, not per-component — so the vendor stylesheet routes through `globals.css`. Re-theme the `fc-` overrides to Heartwood tokens too (consistency).
- **Alternatives considered**: keeping one `CalendarView.module.css` for the `:global` rules — rejected by the user (chose "move to a global stylesheet"); this lets us delete all `*.module.css`.

## Decision 6 — Dynamic classes & inline styles

- **Decision**: Replace `styles[key]` dynamic lookups (8 files) with explicit maps from the runtime value to a Tailwind class string (e.g. `const statusClass: Record<Status,string> = {…}`), composed with `clsx`. Keep genuinely dynamic **inline `style={}`** (12 files: `FadeInOnScroll` `transitionDelay`, `CalendarEventBlock` per-status color, chart geometry) as inline styles — a sanctioned dynamic exception, not a CSS-Module concern.
- **Rationale**: utilities are static strings; data-driven values either map to a fixed utility set or stay inline. Tailwind's content scanner needs whole class names, so maps must list full literals (no string interpolation into class names).
- **Alternatives considered**: arbitrary values with interpolation (`bg-[${color}]`) — rejected (Tailwind can't scan dynamic strings; would not emit the class).

## Decision 7 — Pseudo-elements → variants

- **Decision**: `::backdrop` → `backdrop:` variant (modal `<dialog>`); `::placeholder` → `placeholder:` variant.
- **Rationale**: native Tailwind variants cover both.

## Decision 8 — Scope & retained artifacts

- **Decision**: `packages/ui` is **out of scope** (user scoped to `apps/web/src/`); it keeps its CSS Module and Next.js keeps CSS-Module support. Keep `apps/web/src/styles/tokens.css` — `globals.css` base rules and `packages/ui` still reference `--color-*`. Optionally re-point `globals.css` base `html/body`/`:focus-visible` to Heartwood tokens (`--canvas`/`--ink`/`--terra`) as part of unifying — this is the most globally-visible change (page background → warm parchment), so it is its own task and called out explicitly.
- **Rationale**: respect the stated scope; avoid breaking `packages/ui` and the global reset.

## Decision 9 — Definition of "no regression" (revised)

- **Decision**: "Zero styling regression" = no broken layout, spacing, responsive behavior, RTL mirroring, or functionality. The **color/theme change is intentional** (Decision 1) and is NOT counted as a regression.
- **Verification**: typecheck + production build + Cypress E2E green; manual spot-check in `en` and `he`; grep confirms no `*.module.css` and no `styles` imports remain in `apps/web/src/`.

## Open questions

None. Both scope forks resolved by the user (re-theme now; FullCalendar → global stylesheet).
