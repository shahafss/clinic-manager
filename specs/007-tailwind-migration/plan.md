# Implementation Plan: CSS Modules → Tailwind Migration

**Branch**: `dev` (feature folder `007-tailwind-migration`) | **Date**: 2026-06-10 | **Spec**: inline (requirements supplied via `/speckit-plan`; no separate `spec.md`)

**Input**: Migrate all existing UI in `apps/web/src/` from CSS Modules to Tailwind utility classes and delete every `*.module.css` file. Builds on the toolchain stood up in `specs/006-tailwind-setup/`.

## Summary

Convert the entire `apps/web/src/` UI surface — **68 `*.module.css` files (~5,076 CSS lines) imported by 70 `.tsx` files** — to Tailwind utility classes written directly in the components, then delete each `*.module.css` once its component is migrated. This unifies the styling architecture ahead of any visual redesign.

**Per the user's decisions on the two scope forks:**

1. **Re-theme onto Heartwood tokens now.** Existing modules use the legacy `--color-*` palette (primary = blue `#2563eb`); they are migrated to the new Heartwood theme tokens (`bg-terra`, `text-ink`, `rounded-xl`, design-system spacing, etc.). This intentionally changes colors. **Minor pixel/color compromises are permitted** to land on a theme token rather than build an awkward arbitrary-value workaround.
2. **FullCalendar `:global(.fc-*)` overrides move to a dedicated global stylesheet** (`apps/web/src/styles/vendor/fullcalendar.css`, imported once from `globals.css`). FullCalendar renders its own DOM, so its internals cannot be styled with utility classes; this is the one unavoidable global-CSS carve-out. After extraction, `CalendarView.module.css` is deleted like the rest.

**What is preserved exactly:** DOM structure, component APIs, layout, responsive behavior (breakpoints), RTL behavior (Hebrew, via CSS logical properties → Tailwind logical utilities), and all UX/functionality. **What intentionally changes:** the color palette (and possibly a few px values), as a deliberate re-theme — not a regression.

**Out of scope:** `packages/ui` (the user scoped this to `apps/web/src/` only — it keeps its CSS Module and the build keeps CSS-Module support); any layout/UX redesign; `apps/web/src/styles/tokens.css` removal (still consumed by `globals.css` base rules and `packages/ui`).

## Technical Context

**Language/Version**: TypeScript 5.7 (strict), React 18.3, Next.js 14.2 (App Router).

**Primary Dependencies**: `tailwindcss@^3.4` (theme already maps Heartwood tokens — see 006), `clsx` (already present, for conditional/variant class composition), `next-intl` (locale/`dir`). No new dependencies expected.

**Storage / Testing / Platform**: unchanged. Verification = `pnpm turbo run typecheck` + `pnpm turbo run build` + the existing Cypress E2E suite, plus a manual visual spot-check in **both** `en` and `he` locales.

**Project Type**: Web app (monorepo). This phase touches only `apps/web/src/` (+ `apps/web/tailwind.config.ts` and `globals.css` for shared concerns).

**Constraints**:

- **No Git operations** — user manages Git manually.
- Preserve DOM, layout, responsive + RTL behavior; re-theme colors onto Heartwood tokens (intentional).
- One component per `.tsx` file (unchanged); co-located tests stay.
- Delete each `*.module.css` only after its component fully compiles without it.

**Scale/Scope**: 68 module files / 70 components, grouped by feature: dashboard (26, incl. tiles + skeletons + loading), patients (8), app routes (7, incl. `auth.module.css`), marketing (5), calendar (5), appointments (4), soap-notes (3), shared `components/*` (~10: AppHeader, UserMenu, Avatar, Logo, LanguageSwitcher, GlobalPatientSearch(+Results), FadeInOnScroll, RouteLoadingSpinner).

### Notable risk areas (full detail in research.md)

- **RTL / CSS logical properties** — heavy use of `padding-inline`, `margin-inline-start`, `inset-inline-end`, `text-align: start`, `border-block-end`. Map to Tailwind logical utilities (`ps-/pe-`, `ms-/me-`, `start-/end-`, `text-start/text-end`; `py-`/`border-b` already match the block axis). **Must be verified in the `he` locale** — this is the single highest-regression-risk area.
- **`HeroComposition.module.css` (376 lines)** — the largest, most intricate file (animated marketing hero). Highest-effort single migration; isolate it.
- **Breakpoints** — mixed legacy `(max-width)` and modern range syntax, values 640/768/900/1024/1025/600px. Register exact `screens` in `tailwind.config.ts` and/or use `max-[…px]:` / `min-[…px]:` arbitrary variants; snap near-standard values (e.g. 600→`sm` 640) only where visually safe (permitted minor compromise).
- **`@keyframes` in 7 files** — lift into `tailwind.config.ts` `theme.extend.keyframes`/`animation`; reuse the existing `cm-*` animations where identical.
- **Dynamic class selection** (8 files using `clsx`/`styles[key]`) — replace `styles[key]` lookups with literal maps of utility strings; keep `clsx` for conditionals.
- **Dynamic inline `style={}`** (12 files, e.g. `FadeInOnScroll` `transitionDelay`, `CalendarEventBlock` per-status color, chart values) — these stay as inline styles (legitimate dynamic exception, already sanctioned in plan 001); not part of the CSS-Module migration.
- **Pseudo-elements** — `::backdrop` (modal `<dialog>`), `::placeholder` → Tailwind `backdrop:` / `placeholder:` variants.
- **Cypress selectors** — verify no spec relies on hashed CSS-Module class names (should use roles/`data-testid`); fix any that do.

## Constitution Check

_GATE: Must pass before Phase 0 research. Re-check after Phase 1 design._

| Principle / Rule                                                                            | Status  | Notes                                                                                                                                            |
| ------------------------------------------------------------------------------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| VII — Styling uses **Tailwind CSS**; CSS Modules **deprecated** (constitution v1.3.0)       | ✅ PASS | This migration directly _implements_ the v1.3.0 mandate — removing CSS Modules from `apps/web/src/` is the goal.                                 |
| VII — One component per `.tsx` file                                                         | ✅ PASS | No components split/merged; only their styling mechanism changes.                                                                                |
| VII — "SPA inside Next.js" rendering model (RSC marketing / client dashboard / React Query) | ✅ PASS | Server/client boundaries and data fetching untouched; only `className`/markup styling changes. Marketing Server Components keep their structure. |
| VII — co-located tests                                                                      | ✅ PASS | Co-located `*.cy.ts`/`*.test.tsx` remain; only `*.module.css` is removed.                                                                        |
| TS strictness (no `any`, no casting)                                                        | ✅ PASS | Utility migration is string/JSX-level; no type changes.                                                                                          |
| Testing / build gate (CLAUDE.md §7)                                                         | ✅ PASS | DoD = typecheck + production build + Cypress E2E green; visual spot-check en+he.                                                                 |

**Gate resolution**: No deviations. The constitution (v1.3.0) now mandates Tailwind and deprecates CSS Modules, so this work is fully aligned — no Complexity Tracking entries required. (The one global-CSS carve-out for FullCalendar is a vendor-DOM necessity, not a styling-system exception: utilities still govern all app-owned markup.)

## Project Structure

### Documentation (this feature)

```text
specs/007-tailwind-migration/
├── plan.md              # This file
├── research.md          # Phase 0 — migration decisions & mapping tables
├── quickstart.md        # Phase 1 — per-file migration recipe + verification
└── tasks.md             # Phase 2 — created by /speckit-tasks
```

`data-model.md` / `contracts/` are **N/A** — no data entities or external interfaces; this is a styling refactor.

### Source Code (repository root)

```text
apps/web/
├── tailwind.config.ts                     # EDIT — add `screens` (exact breakpoints) + migrated @keyframes/animation; add legacy→Heartwood notes
└── src/
    ├── styles/
    │   ├── globals.css                     # EDIT — @import vendor/fullcalendar.css; optionally re-point base html/body/focus to Heartwood tokens
    │   ├── tokens.css                      # KEEP — legacy --color-* still used by globals.css base + packages/ui
    │   ├── design-system/*.css             # KEEP — Heartwood tokens (from 006)
    │   └── vendor/
    │       └── fullcalendar.css            # NEW — extracted :global(.fc-*) overrides from CalendarView
    ├── app/[locale]/**                     # MIGRATE — (auth)/auth.module.css, (app) route loading.module.css, treatment-types page, etc.
    ├── components/**                        # MIGRATE — AppHeader, UserMenu, Avatar, Logo, LanguageSwitcher,
    │                                        #   GlobalPatientSearch(+Results), FadeInOnScroll, RouteLoadingSpinner
    └── features/**                          # MIGRATE — dashboard (26), patients (8), marketing (5),
                                             #   calendar (5), appointments (4), soap-notes (3)

# For every migrated component: rewrite className → Tailwind utilities in the .tsx,
# then DELETE the co-located *.module.css.

packages/ui/                                # OUT OF SCOPE — keeps its CSS Module; build retains CSS-Module support
```

**Structure Decision**: Migrate **feature-vertical by feature-vertical**, leaf components before their containers, so each slice is independently testable and the app keeps building throughout. Shared primitives (`components/*` — Avatar, Logo, AppHeader, etc.) migrate first since features depend on them. The only new shared artifact is `styles/vendor/fullcalendar.css`; `tailwind.config.ts` gains exact `screens` + the lifted component keyframes once, up front (foundational), so per-component tasks can use named responsive/animation utilities.

## Phase 0 — Research

See `research.md`. Resolves: legacy→Heartwood color/spacing mapping table, breakpoint→`screens` mapping, logical-property→Tailwind-utility mapping (RTL), keyframe lifting, dynamic-class and inline-style handling, FullCalendar extraction, and the revised definition of "no regression" (no broken layout/behavior/RTL; color re-theme is intentional). No open `NEEDS CLARIFICATION`.

## Phase 1 — Design & Verification

1. **No data model / contracts** — N/A.
2. **Per-file migration recipe** (`quickstart.md`): read the `*.module.css` + its `.tsx`; translate each selector to utilities on the corresponding element (theme tokens, logical utilities, responsive/`max-`/`min-` variants, `clsx` for conditionals); lift any `@keyframes` to config; move FullCalendar globals to the vendor stylesheet; delete the `*.module.css`; confirm no remaining `styles.` references; typecheck.
3. **Foundational config** (done once, before component tasks): add exact `screens` to `tailwind.config.ts`; lift the 7 components' `@keyframes` into `theme.extend`; create `styles/vendor/fullcalendar.css` and wire it in `globals.css`.
4. **Verification / Definition of Done**:
   - `pnpm turbo run typecheck` — zero errors; **zero remaining `*.module.css` in `apps/web/src/`** and zero `import styles from '*.module.css'`.
   - `pnpm turbo run build` — green production build.
   - Existing **Cypress E2E** suite green (fix any specs coupled to hashed class names).
   - **Manual visual spot-check in `en` AND `he`** — layout, spacing, and especially RTL mirroring intact; colors are the intended Heartwood re-theme.
5. **Agent context**: update the active-plan pointer in `CLAUDE.md` to this plan.

## Phase 2 — Tasks

Generated by `/speckit-tasks` into `tasks.md` (one migration task per component/file, grouped by feature, foundational config first).
