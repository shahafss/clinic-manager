# Implementation Plan: Tailwind CSS Infrastructure & Design System Integration

**Branch**: `dev` (feature folder `006-tailwind-setup`) | **Date**: 2026-06-10 | **Spec**: inline (see Summary — no separate `spec.md`; requirements supplied directly via `/speckit-plan`)

**Input**: User request — adopt Tailwind CSS in `apps/web`, integrate the Heartwood Holistic design system from `_design_system/`, update governing docs to deprecate CSS Modules. **Infrastructure + configuration + documentation ONLY — no page/component refactors.**

## Summary

We are making a deliberate architectural shift for the frontend (`apps/web`): **Tailwind CSS replaces CSS Modules as the mandated styling system for all _new_ UI work.** This phase installs and configures the toolchain and wires in the new "Heartwood Holistic" design system, but **refactors nothing** — every existing CSS-Modules page and component must look and behave exactly as it does today.

Technical approach:

1. Install **Tailwind CSS v3.4 + PostCSS + Autoprefixer** in `apps/web` (config-file driven, matching the explicit request to translate tokens into `tailwind.config.ts`).
2. Translate the design-system tokens (`_design_system/tokens/*.css`) into `apps/web`: the **CSS custom properties + keyframes** become a global token layer; their values are then **referenced** (via `var(--…)`) from `tailwind.config.ts` `theme.extend`. This keeps a single source of truth and lets utilities resolve to the live tokens.
3. **Disable Tailwind Preflight** and import only the **class-scoped** design-system utilities — never the design system's opinionated global element selectors. This is the mechanism that guarantees **zero visual regression** on existing pages (the strict boundary).
4. Update the **Master Plan** (`specs/001-clinic-management-platform/plan.md`) and **`CLAUDE.md`** to deprecate CSS Modules and mandate Tailwind for new UI, including the coexistence policy for the migration period.
5. Flag (and recommend) the companion **constitution amendment** — the constitution currently forbids Tailwind; this is documented as a justified, user-authorized deviation (see Constitution Check + Complexity Tracking).

**Out of scope (hard boundary):** refactoring/restyling any existing page or component (dashboard, treatment-types, calendar, marketing, auth, `packages/ui`), removing any `*.module.css`, changing existing tokens (`apps/web/src/styles/tokens.css`), or building new product UI.

## Technical Context

**Language/Version**: TypeScript 5.7 (strict), React 18.3, Next.js 14.2 (App Router).

**Primary Dependencies (added this phase)**: `tailwindcss@^3.4`, `postcss@^8.4`, `autoprefixer@^10.4` — all `devDependencies` of `apps/web`.

**Storage**: N/A (frontend build tooling only).

**Testing**: Production build is the authoritative gate (`pnpm turbo run build`) — per CLAUDE.md §7 it is the only gate that catches Next.js bundling / server-client boundary issues. Typecheck (`pnpm turbo run typecheck`). Plus a Tailwind **compile sanity check** (a known utility class must appear in the generated CSS). Cypress E2E is not meaningfully exercised by config-only work; no new product UI is built, so no new user-flow test is warranted this phase.

**Target Platform**: Browsers (Vercel-hosted `apps/web`); same-origin API proxy unaffected.

**Project Type**: Web application (pnpm + Turborepo monorepo). This phase touches only `apps/web`.

**Performance Goals**: No runtime regression. Tailwind JIT only emits used utilities; with Preflight disabled the added global CSS is limited to token declarations + design-system class utilities. Production build must remain green.

**Constraints**:

- **Zero visual/behavioral change** to any existing page or component.
- **No Git operations** — the user manages Git manually. No `git add/commit/branch/checkout`.
- Honor existing architecture: same-origin `/api` proxy, `transpilePackages`, next-intl plugin, CSS-Modules pages continue to build untouched.

**Scale/Scope**: One workspace (`apps/web`). ~3 new dependencies, ~2 config files, 1 token layer (5 small CSS files), edits to `globals.css`, and 2 governance-doc updates (+1 recommended constitution amendment).

## Constitution Check

_GATE: Must pass before Phase 0 research. Re-check after Phase 1 design._

| Principle / Rule                                                                            | Status           | Notes                                                                                                                                          |
| ------------------------------------------------------------------------------------------- | ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| VII — "Styling uses **CSS Modules ONLY**. … Tailwind … forbidden."                          | ⚠️ **DEVIATION** | This phase introduces Tailwind. This is the explicit purpose of the work. Requires a constitution amendment — see below + Complexity Tracking. |
| VII — One component per `.tsx` file                                                         | ✅ PASS          | No components created or changed.                                                                                                              |
| VII — "SPA inside Next.js" rendering model (RSC marketing / client dashboard / React Query) | ✅ PASS          | Untouched — no fetching or rendering-model changes.                                                                                            |
| Tech Stack — "Styling: CSS Modules exclusively"                                             | ⚠️ **DEVIATION** | Same deviation as above; same amendment covers it.                                                                                             |
| Tech Stack — Next.js 14 / React 18 / monorepo                                               | ✅ PASS          | Versions unchanged; only devDependencies added.                                                                                                |
| TypeScript strictness — no `any`, no casting                                                | ✅ PASS          | `tailwind.config.ts` typed via `Config` from `tailwindcss`.                                                                                    |
| Testing — feature complete only with tests / build gate                                     | ✅ PASS          | DoD = typecheck + production build green + Tailwind compile sanity check (§Phase 1).                                                           |

**Gate resolution**: The two ⚠️ deviations are **expected and authorized** — adopting Tailwind is the stated goal. The constitution's own Governance section states: _"Deviations from this stack require a constitution amendment."_ Therefore this plan treats a constitution amendment as a **required companion task** (Phase 1, documentation) and records the justification in Complexity Tracking. The user's instruction named the Master Plan and `CLAUDE.md` explicitly; the constitution is the supreme source those two derive from, so leaving it contradicting them would be incoherent. **Recommendation: run `/speckit-constitution` to amend Principle VII + Tech Stack** (the plan includes a task to do so; if the user prefers to keep the constitution change separate, the Tailwind setup tasks are still independently executable). Gate **PASSES with documented deviation.**

## Project Structure

### Documentation (this feature)

```text
specs/006-tailwind-setup/
├── plan.md              # This file
├── research.md          # Phase 0 — decisions (Tailwind version, Preflight, token strategy)
├── quickstart.md        # Phase 1 — how to verify the setup locally
└── tasks.md             # Phase 2 — created by /speckit-tasks (NOT by /speckit-plan)
```

`data-model.md` and `contracts/` are **N/A** — this phase introduces no data entities and no external/API interface; it is purely frontend build infrastructure.

### Source Code (repository root)

```text
apps/web/
├── tailwind.config.ts            # NEW — content globs + theme.extend (tokens via var(--…)) + preflight:false
├── postcss.config.mjs            # NEW — { plugins: { tailwindcss, autoprefixer } }
├── package.json                  # EDIT — add tailwindcss, postcss, autoprefixer (devDependencies)
└── src/
    ├── app/
    │   └── layout.tsx            # UNCHANGED — already imports ../styles/globals.css (single import site)
    └── styles/
        ├── globals.css           # EDIT — add @import of design-system tokens + @tailwind directives
        ├── tokens.css            # UNCHANGED — legacy CSS-Modules tokens (coexist; do not touch)
        └── design-system/        # NEW — Heartwood tokens brought into the build
            ├── colors.css        #   :root custom properties (terra, sage, sand, ink, line, status…)
            ├── typography.css    #   font @import (Google Fonts) + type/leading/tracking/weight vars
            ├── spacing.css       #   spacing scale, radii, shadows, z-index vars
            ├── animations.css    #   easing/duration vars + @keyframes (cm-rise/fade/pulse/draw)
            └── utilities.css     #   ONLY class-scoped DS utilities (.cm-root/.cm-num/.cm-lift/
                                  #   .cm-kicker/.cm-scroll) — NO global element selectors

_design_system/                   # SOURCE (repo root) — read-only reference; not part of the build

specs/001-clinic-management-platform/plan.md   # EDIT — Master Plan: deprecate CSS Modules, mandate Tailwind
CLAUDE.md                                        # EDIT — §2/§3 styling rules updated
.specify/memory/constitution.md                 # EDIT (recommended, via /speckit-constitution) — Principle VII + Tech Stack
```

**Structure Decision**: Single-workspace change confined to `apps/web`. The design-system tokens are physically copied/translated into `apps/web/src/styles/design-system/` (rather than imported from the root `_design_system/`, which is outside the Next.js build and module graph). `globals.css` remains the one global stylesheet imported by the root `layout.tsx`, so it is the natural single wiring point for both the token layer and the `@tailwind` directives — no new import site, fully reversible.

### Critical design decisions (rationale in research.md)

- **Tailwind v3.4, config-file driven.** Matches the explicit instruction to translate tokens "into the `tailwind.config.ts` theme." (Tailwind v4's CSS-first `@theme` model was considered and rejected for this phase — see research.md.)
- **`corePlugins.preflight = false`.** Tailwind's Preflight is a global reset that would re-style every existing CSS-Modules page (margins, headings, borders, form elements) and break the strict boundary. Existing `globals.css` already supplies the project reset. Preflight stays off for this phase.
- **Tokens declared once as CSS variables, referenced from the config.** `theme.extend` maps token names → `var(--terra)` etc., so utilities resolve to the live design-system values and there is no duplicated literal palette to drift.
- **Only class-scoped DS utilities are imported.** The design system's `base.css` also defines global selectors (`:focus-visible` in terracotta, bare `button {}`, `*`). Importing those globally would alter existing pages' focus rings/cursors. We import the `.cm-*` class utilities only and **omit** the global element selectors. This is the single most important guard for "no change to existing pages."
- **Namespaced/overriding scales are intentional.** The Heartwood spacing/radii/shadow scales differ from Tailwind defaults (e.g. DS `space-3 = 10px` vs Tailwind `3 = 12px`). Because no existing code uses Tailwind utilities yet, overriding the default scales to the DS scale is safe and desirable for new UI. Documented in research.md.

## Complexity Tracking

> Filled because Constitution Check has a justified deviation.

| Violation                                                                                             | Why Needed                                                                                                                                                                            | Simpler Alternative Rejected Because                                                                                                                                                                                                                                   |
| ----------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Introduce Tailwind, contradicting Principle VII / Tech Stack ("CSS Modules ONLY; Tailwind forbidden") | This is the explicit, user-authorized architectural direction: standardize new UI on Tailwind + the Heartwood design system.                                                          | Staying on CSS Modules is the "simpler" status quo but is exactly what the user is deciding to move off; the per-component `*.module.css` + hand-maintained `tokens.css` approach does not scale to the new design system's token surface and utility-driven workflow. |
| Constitution amendment required (beyond the user's named Master Plan + CLAUDE.md)                     | The constitution is the source of truth the other two docs derive from; leaving it forbidding Tailwind makes governance self-contradictory and would fail future Constitution Checks. | Editing only the Master Plan + CLAUDE.md (as literally requested) was rejected because it leaves the binding constitution in direct conflict; the amendment is recommended and tasked, but kept separable so the user can run `/speckit-constitution` themselves.      |
| Two coexisting token systems (`tokens.css` + `design-system/*`) during migration                      | Existing CSS-Modules pages still depend on `--color-*` tokens; the new Tailwind/DS work needs the Heartwood `--terra`/`--ink`/… tokens. They must coexist until pages migrate.        | Replacing `tokens.css` now was rejected — it would restyle every existing page, violating the strict no-refactor boundary. The variable namespaces don't collide (`--color-*` vs `--terra`/`--ink`/…), so coexistence is safe.                                         |

## Phase 0 — Research

See `research.md`. Resolves: Tailwind major version, Preflight strategy, token-translation strategy (variables-referenced-from-config vs literal values in config), font loading (keep CDN `@import` vs `next/font`), and scale-override safety. No open `NEEDS CLARIFICATION` remain.

## Phase 1 — Design & Verification

1. **No data model / no contracts** — N/A for build infrastructure.
2. **Verification approach** (Definition of Done for this phase):
   - `pnpm turbo run typecheck` — zero TS errors (`tailwind.config.ts` typed with `Config`).
   - `pnpm turbo run build` — production build green (authoritative gate per CLAUDE.md §7; proves Tailwind/PostCSS is wired without breaking the Next.js bundle or the existing CSS-Modules pages).
   - **Tailwind compile sanity check**: confirm a known utility (e.g. `bg-terra` / `text-ink`) is emitted in the build's CSS output, proving the token theme is live. Documented in `quickstart.md`.
   - **Boundary check**: existing pages render unchanged (Preflight off, no global DS selectors imported).
3. **Agent context**: `CLAUDE.md` updated in §2/§3 to mandate Tailwind for new UI and document the CSS-Modules deprecation + coexistence policy.

## Phase 2 — Tasks

Generated by `/speckit-tasks` into `tasks.md` (not created here).
