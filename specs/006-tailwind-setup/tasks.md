---
description: 'Task list for Tailwind CSS infrastructure & design system integration'
---

# Tasks: Tailwind CSS Infrastructure & Design System Integration

**Input**: Design documents from `/specs/006-tailwind-setup/`

**Prerequisites**: plan.md (required), research.md, quickstart.md. No `spec.md` — requirements were supplied inline via `/speckit-plan`; there are **no P1/P2/P3 user stories**. Phases below are organized by **workstream** (labeled WS1–WS3 in place of user-story labels for traceability).

**Tests**: This is build/config infrastructure with **no new product UI or utility functions**, so the constitution's Jest/Supertest/Cypress mandate does not produce meaningful targets. Verification is by **typecheck + production build + a Tailwind compile sanity check** (CLAUDE.md §7 — the build gate is the authoritative proof for toolchain/bundling changes).

**⛔ STRICT BOUNDARY**: No existing page or component may be refactored or visually changed. Do NOT edit `apps/web/src/styles/tokens.css`, delete any `*.module.css`, or touch `packages/ui`.

**⛔ NO GIT**: Do not run any `git` command or create commits — the user manages Git manually.

## Format: `[ID] [P?] [WS] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[WS]**: Workstream this task belongs to (WS1 config, WS2 wiring/verify, WS3 governance)
- Exact file paths included in each description

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Install the toolchain and scaffold its config entry point.

- [x] T001 Add `tailwindcss@^3.4`, `postcss@^8.4`, `autoprefixer@^10.4` to the `devDependencies` of `apps/web/package.json`, then run `pnpm install` from the repo root.
- [x] T002 Create `apps/web/postcss.config.mjs` exporting `{ plugins: { tailwindcss: {}, autoprefixer: {} } }`.

---

## Phase 2: Foundational (Design-System Token Layer)

**Purpose**: Bring the Heartwood tokens into the `apps/web` build as CSS custom properties + keyframes. These MUST exist before the Tailwind theme can reference them (WS1).

**⚠️ CRITICAL**: `tailwind.config.ts` theme mapping (Phase 3) depends on these variables existing.

- [x] T003 [P] Create `apps/web/src/styles/design-system/colors.css` — copy the `:root` color custom properties from `_design_system/tokens/colors.css` (`--canvas`, `--surface*`, `--ink*`, `--line*`, `--terra*`, `--sage*`, `--sand*`, `--clay`, `--gold*`, `--mist*`, `--status-*`).
- [x] T004 [P] Create `apps/web/src/styles/design-system/typography.css` — copy the Google Fonts `@import` (Bricolage Grotesque + Hanken Grotesk) and the type/leading/tracking/weight vars from `_design_system/tokens/typography.css`.
- [x] T005 [P] Create `apps/web/src/styles/design-system/spacing.css` — copy spacing scale, radii (`--r-*`), shadows (`--shadow-*`), and z-index vars from `_design_system/tokens/spacing.css`.
- [x] T006 [P] Create `apps/web/src/styles/design-system/animations.css` — copy easing/duration vars and `@keyframes` (`cm-rise`, `cm-fade`, `cm-draw`, `cm-pulse`) from `_design_system/tokens/animations.css`.
- [x] T007 Create `apps/web/src/styles/design-system/utilities.css` — copy ONLY the **class-scoped** utilities from `_design_system/tokens/base.css` (`.cm-root`, `.cm-num`, `.cm-lift`, `.cm-kicker`, `.cm-scroll` and their `prefers-reduced-motion` block). **Omit** the global element selectors (`:focus-visible`, bare `button {}`, bare `*`) — importing them would change existing pages (research.md Decision 4).

**Checkpoint**: All design-system tokens resolve in the browser; no global selectors leaked.

---

## Phase 3: WS1 — Tailwind Config & Theme Translation 🎯 Core

**Goal**: A typed `tailwind.config.ts` whose theme maps every design-system token to a `var(--…)` reference, with Preflight off.

**Independent Test**: After Phase 4 wiring, `bg-terra` / `text-ink` / `rounded-xl` / `shadow-md` compile to rules referencing the matching `var(--…)`.

- [x] T008 [WS1] Create `apps/web/tailwind.config.ts` typed with `import type { Config } from 'tailwindcss'`: set `content: ['./src/**/*.{ts,tsx}']`, `corePlugins: { preflight: false }`, `plugins: []`, and an empty `theme.extend` to be filled by the next tasks.
- [x] T009 [P] [WS1] In `apps/web/tailwind.config.ts`, map `theme.extend.colors` to the design-system palette via CSS variables — e.g. `terra: { DEFAULT: 'var(--terra)', 700: 'var(--terra-700)', soft: 'var(--terra-soft)' }`, plus `sage`/`sand`/`gold`/`mist` (DEFAULT + soft), `clay`, `canvas`, `surface`/`surface-2`/`surface-3`, `ink`/`ink-2`/`ink-3`, `line`/`line-2`, and `status` (`ok`/`warn`/`alert`).
- [x] T010 [P] [WS1] In `apps/web/tailwind.config.ts`, map typography: `fontFamily` (`display: ['var(--font-display)']`, `sans/ui: ['var(--font-ui)']`, `mono`), `fontSize` (`2xs`→`hero` via `var(--text-*)`), `lineHeight` (`var(--leading-*)`), `letterSpacing` (`var(--tracking-*)`), `fontWeight` (`var(--weight-*)`).
- [x] T011 [P] [WS1] In `apps/web/tailwind.config.ts`, map `spacing` (1–16 → `var(--space-*)`), `borderRadius` (`sm`/`md`/`lg`/`xl`/`pill` → `var(--r-*)`), `boxShadow` (`sm`/`md`/`lg` → `var(--shadow-*)`, plus `focus`), and `zIndex` (`base`/`raised`/`overlay`/`modal`/`toast`).
- [x] T012 [P] [WS1] In `apps/web/tailwind.config.ts`, map motion: `keyframes` + `animation` for `cm-rise`/`cm-fade`/`cm-pulse`, `transitionTimingFunction` (`var(--ease-*)`), and `transitionDuration` (`var(--dur-*)`).

**Checkpoint**: Config is complete and type-safe; theme is fully token-backed.

---

## Phase 4: WS2 — Wiring & Verification

**Goal**: Tailwind directives + token layer loaded once via the existing global stylesheet, and all gates green with existing pages unchanged.

**Independent Test**: Production build succeeds and a DS utility appears in the emitted CSS.

- [x] T013 [WS2] Edit `apps/web/src/styles/globals.css`: add (at the top, with the existing `@import './tokens.css'`) `@import` statements for the five `./design-system/*.css` files, then append `@tailwind base;` `@tailwind components;` `@tailwind utilities;`. Do not remove or alter the existing reset rules or the legacy `tokens.css` import. (Root `layout.tsx` already imports `globals.css` — no new import site.)
- [x] T014 [WS2] Run `pnpm turbo run typecheck` — expect zero errors.
- [x] T015 [WS2] Run `pnpm turbo run build` — expect a green production build (authoritative gate; proves PostCSS/Tailwind wiring without breaking existing CSS-Modules pages).
- [x] T016 [WS2] Tailwind compile sanity check (quickstart.md §3): temporarily add `bg-terra` to one element, build, `grep "var(--terra)" apps/web/.next/static/css/`, then **remove** the temporary class.
- [x] T017 [WS2] Boundary check (quickstart.md §4): run `pnpm turbo run dev`, confirm dashboard/treatment-types/calendar/marketing/auth render identically — focus rings still blue (`--color-focus`), no restyled headings/margins/cursors.

**Checkpoint**: Toolchain live, design tokens usable, zero regression.

---

## Phase 5: WS3 — Governance Documentation

**Goal**: Make the CSS-Modules→Tailwind shift official across the governing docs.

**Independent Test**: Master Plan and constitution no longer mandate "CSS Modules ONLY"; they mandate Tailwind for new UI with a stated coexistence policy.

- [x] T018 [WS3] Update the Master Plan `specs/001-clinic-management-platform/plan.md`: in the frontend/styling sections, deprecate CSS Modules, mandate Tailwind + the Heartwood design system for all new UI, and document the coexistence policy (legacy `*.module.css` + `tokens.css` remain until migrated; new components use Tailwind). Do NOT alter unrelated plan content. _(Note: the working-tree file was restored after the speckit setup script clobbered it; confirm it shows the full original content before editing.)_
- [x] T019 [WS3] Amend the constitution via `/speckit-constitution`: revise **Principle VII** and the **Technology Stack** "Styling" line so Tailwind is the mandated styling system and CSS Modules are deprecated (remove the "Tailwind … forbidden" clause). Required for governance coherence (plan.md Constitution Check / Complexity Tracking) — without it the constitution contradicts the Master Plan & `CLAUDE.md`.

> ✅ Already completed during `/speckit-plan` (agent-context step): `CLAUDE.md` §2/§3 styling rules and the active-feature-plan pointer. No further `CLAUDE.md` task needed.

**Checkpoint**: All governing docs agree: Tailwind mandated, CSS Modules deprecated.

---

## Phase 6: Polish & Cross-Cutting Concerns

- [x] T020 Run the full `specs/006-tailwind-setup/quickstart.md` validation end-to-end (all four checks) and confirm any temporary verification edits were reverted.
- [x] T021 [P] Record the out-of-scope follow-up in the plan/readme: migrate the Google Fonts CDN `@import` to self-hosted `next/font` `.woff2` before these fonts back production UI (research.md Decision 6). Documentation only — do not implement this phase.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately.
- **Foundational (Phase 2)**: Depends on Phase 1 (`pnpm install`). BLOCKS Phase 3 (the theme references these variables).
- **WS1 (Phase 3)**: Depends on Phase 2 (token variables must exist).
- **WS2 (Phase 4)**: Depends on Phase 3 (config) and Phase 2 (token files to import). T014→T015→T016→T017 run in sequence; T013 precedes all of them.
- **WS3 (Phase 5)**: Independent of WS1/WS2 — documentation only; can run in parallel with Phases 1–4.
- **Polish (Phase 6)**: After WS2 verification passes.

### Parallel Opportunities

- T003–T006 (token CSS files) are all `[P]` — different files, no interdependencies. T007 is independent too but listed separately for emphasis.
- T009–T012 (theme mapping) are all `[P]` once T008 creates the config skeleton — they edit distinct `theme.extend` keys (coordinate on the single file or apply sequentially if editing the same file concurrently is awkward).
- WS3 (T018, T019) can proceed at any time, in parallel with the technical setup.

---

## Parallel Example: Phase 2 Token Layer

```bash
# Create the four token files together (different files, no deps):
Task: "Create apps/web/src/styles/design-system/colors.css"
Task: "Create apps/web/src/styles/design-system/typography.css"
Task: "Create apps/web/src/styles/design-system/spacing.css"
Task: "Create apps/web/src/styles/design-system/animations.css"
```

---

## Implementation Strategy

### Critical path (recommended order)

1. **Phase 1** Setup → **Phase 2** token layer → **Phase 3** config/theme → **Phase 4** wire + verify. This is the smallest sequence that delivers a working, regression-free Tailwind toolchain.
2. **Phase 5** governance docs can be done by anyone in parallel.
3. **Phase 6** polish/validation last.

### Definition of Done (this phase)

- `pnpm turbo run typecheck` green.
- `pnpm turbo run build` green (existing pages still build).
- A DS-backed utility (e.g. `bg-terra`) compiles to `var(--terra)` in the build output.
- Existing pages visually unchanged (Preflight off, no DS global selectors).
- Master Plan + `CLAUDE.md` updated; constitution amendment applied (T019).

---

## Notes

- `[P]` = different files, no dependencies.
- **No Git operations** — user manages Git manually (do not commit).
- **Strict boundary** — no existing page/component refactors; `tokens.css` and `*.module.css` untouched.
- Remove any temporary verification edits (T016) before considering the phase done.
- This phase builds **no product UI**; the first real Tailwind UI lands in a later, separate feature.
