# Quickstart: Migrating a Component from CSS Modules to Tailwind

The repeatable recipe for each of the 68 `*.module.css` files. Do **foundational config first** (breakpoints, lifted keyframes, FullCalendar vendor stylesheet), then migrate feature-by-feature, leaf components before containers.

## Per-component recipe

1. **Read both files** — the `*.module.css` and the `.tsx` that imports it.
2. **Translate each rule to utilities** on the matching JSX element:
   - Colors → Heartwood tokens (research.md Decision 1 table): `bg-terra`, `text-ink`, `border-line`, `bg-canvas`, `text-status-alert`, …
   - Spacing/radii → design-system scale (`p-7`, `gap-4`, `rounded-xl`, `shadow-md`); snap near values to a token (minor compromise OK).
   - **Logical / RTL** → `ps-/pe-`, `ms-/me-`, `start-/end-`, `text-start/text-end`; `py-`/`border-b` for block axis (Decision 2). **Never** use physical `ml-/mr-/left-/right-` where the source used logical props.
   - Responsive → `max-md:` / `max-[900px]:` / `min-[1025px]:` matching the source `@media` (Decision 3).
   - Pseudo-elements → `backdrop:` / `placeholder:`. States → `hover:`, `focus-visible:`, `disabled:`, `motion-reduce:`.
3. **Conditional / variant classes** → use `clsx`; replace `styles[key]` with an explicit `Record<Value, string>` of full utility strings (Decision 6). No string interpolation into class names (Tailwind can't scan it).
4. **`@keyframes`** → already lifted to `tailwind.config.ts`; use `animate-*`. (Foundational step.)
5. **Genuinely dynamic values** (computed delays, per-row colors, chart geometry) → keep as inline `style={}`.
6. **Remove the import** (`import styles from './X.module.css'`) and **delete the `*.module.css`**.
7. **Typecheck the file**; confirm no remaining `styles.` references.

## Foundational config (once, up front)

- `tailwind.config.ts`: add exact `screens`; lift the 7 components' `@keyframes` into `theme.extend.keyframes`/`animation`.
- Create `apps/web/src/styles/vendor/fullcalendar.css` with the extracted `:global(.fc-*)` overrides (re-themed); `@import` it from `globals.css`.
- (Optional, explicit task) re-point `globals.css` base `html/body`/`:focus-visible` to Heartwood tokens.

## Verification gates (Definition of Done)

```bash
# 1. No CSS Modules remain in apps/web/src
find apps/web/src -name "*.module.css"            # → expect ZERO results
grep -rn "\.module\.css" apps/web/src --include="*.tsx"   # → expect ZERO results

# 2. Typecheck + production build
pnpm turbo run typecheck
pnpm turbo run build

# 3. Existing E2E (fix any spec coupled to hashed class names)
pnpm --filter web test:e2e

# 4. Manual visual spot-check — BOTH locales
pnpm turbo run dev
#   /en/... and /he/...  → layout, spacing, responsive, and RTL mirroring intact.
#   Colors are the intended Heartwood re-theme (NOT a regression).
```

## What counts as a regression (vs. intended)

- ❌ **Regression**: broken layout, wrong spacing, lost responsive breakpoint, RTL no longer mirrors, broken hover/focus/disabled state, lost functionality.
- ✅ **Intended**: blue → terracotta and other Heartwood color shifts; small px snapping to the token scale.

## Migration order (feature verticals)

1. **Foundational config** (screens, keyframes, FullCalendar vendor CSS).
2. **Shared `components/*`** (Avatar, Logo, LanguageSwitcher, RouteLoadingSpinner, GlobalPatientSearch(+Results), AppHeader, UserMenu, FadeInOnScroll) — features depend on these.
3. **Auth** (`auth.module.css`) and **route-level** files (`loading.module.css`, treatment-types page).
4. **marketing** (incl. the 376-line `HeroComposition` — isolate it).
5. **patients**, **appointments**, **soap-notes**.
6. **calendar** (incl. FullCalendar extraction in `CalendarView`).
7. **dashboard** (26 files: tiles, skeletons, hero, loading) — largest batch, last.
8. Final sweep: confirm zero `*.module.css`, run all gates, spot-check en+he.
