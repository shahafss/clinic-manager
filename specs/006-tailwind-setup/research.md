# Phase 0 Research: Tailwind Setup & Design System Integration

## Decision 1 — Tailwind major version: **v3.4** (config-file driven)

- **Decision**: Install `tailwindcss@^3.4` with a `tailwind.config.ts` and a `postcss.config.mjs`.
- **Rationale**: The request explicitly asks to translate tokens "strictly into the `tailwind.config.ts` theme." v3.4 is config-first (`theme.extend`), maps cleanly onto the design-system tokens, and is the best-supported pairing with Next.js 14's built-in PostCSS pipeline. It is stable and low-risk.
- **Alternatives considered**:
  - _Tailwind v4_ — CSS-first (`@theme` blocks in CSS, `@tailwindcss/postcss`), and de-emphasizes the JS/TS config. It contradicts the explicit `tailwind.config.ts` requirement, changes the import directives, and introduces a newer build model right as we also coexist with CSS Modules. Rejected for this phase; can be revisited once pages are migrating.

## Decision 2 — Preflight: **disabled** (`corePlugins.preflight = false`)

- **Decision**: Turn Tailwind's Preflight (global base reset) off.
- **Rationale**: Preflight applies opinionated resets to all elements (margins, headings, lists, borders, form controls). With existing CSS-Modules pages relying on the current `globals.css` reset and `tokens.css`, enabling Preflight would visually change every existing page — a direct violation of the strict "no refactor / no visual change" boundary. The project already ships its own reset, so Preflight is redundant. Re-enabling (scoped) can be considered during actual page migration.
- **Alternatives considered**:
  - _Enable Preflight globally_ — rejected: breaks existing pages.
  - _Scope Preflight under a wrapper class_ — over-engineering for an infra-only phase with no new UI to scope it to. Deferred.

## Decision 3 — Token translation: **declare CSS variables once, reference them from the config**

- **Decision**: Copy the design-system token **values** into `apps/web/src/styles/design-system/*.css` as CSS custom properties + `@keyframes`. In `tailwind.config.ts`, `theme.extend` keys point at those variables (e.g. `colors.terra.DEFAULT = 'var(--terra)'`, `borderRadius.xl = 'var(--r-xl)'`).
- **Rationale**: Single source of truth. Utilities resolve to the live tokens, so a future token change is one edit in CSS — no duplicated literal palette in the config to drift. Mirrors the design system's own variable-based architecture.
- **Alternatives considered**:
  - _Hardcode hex/px literals into the config_ — rejected: duplicates values, drifts from the CSS token files, loses runtime theming.
  - _Import the root `_design_system/styles.css` directly_ — rejected: it lives outside the Next.js module graph/build and pulls in the design system's global element selectors (see Decision 4).

## Decision 4 — Import **only class-scoped** DS utilities; **omit** global element selectors

- **Decision**: Bring in the `.cm-root`, `.cm-num`, `.cm-lift`, `.cm-kicker`, `.cm-scroll` class utilities. Do **not** import the design system `base.css` global selectors: `:focus-visible { outline: terra }`, bare `button { … }`, and the bare `*` rules.
- **Rationale**: Class-scoped utilities are inert until a class is used, so they cannot affect existing pages. The global element selectors _would_ — e.g. the DS `:focus-visible` recolors focus rings from the current `--color-focus` blue to terracotta on every page, and `button { cursor: pointer }` changes existing buttons. Omitting them preserves current appearance. (`box-sizing: border-box` is already set by the existing `globals.css`, so dropping the DS copy is a no-op.)
- **Alternatives considered**:
  - _Import the DS `base.css` verbatim_ — rejected: global side effects on existing pages.

## Decision 5 — Scale overrides are intentional and safe

- **Decision**: Map the Heartwood spacing / radii / shadow / type scales into `theme.extend`, accepting that some keys override Tailwind defaults (e.g. DS `space-3 = 10px` vs Tailwind `3 = 0.75rem/12px`; DS `rounded-sm = 10px` vs Tailwind `2px`).
- **Rationale**: No existing code uses Tailwind utility classes yet (greenfield adoption), so overriding defaults to the design-system scale has zero impact on existing output and gives new UI the correct, on-brand scale by default.
- **Alternatives considered**:
  - _Namespace every token (e.g. `space-ds-3`)_ — rejected as noisy for a from-scratch Tailwind surface; revisit only if a concrete collision with default-scale usage appears.

## Decision 6 — Fonts: **keep the Google Fonts CDN `@import`** for now

- **Decision**: Retain the design system's `@import url(fonts.googleapis.com …)` for Bricolage Grotesque + Hanken Grotesk in `design-system/typography.css`.
- **Rationale**: Matches the design system as delivered and keeps this phase purely infrastructural. The DS readme itself flags self-hosting as a production follow-up.
- **Follow-up (out of scope, noted)**: migrate to `next/font` (self-hosted `.woff2`) for performance/privacy before these fonts go to production UI.

## Decision 7 — Coexistence with the legacy token system

- **Decision**: Leave `apps/web/src/styles/tokens.css` (the `--color-*` CSS-Modules tokens) untouched; the new `design-system/*` tokens (`--terra`, `--ink`, `--line`, …) coexist alongside it.
- **Rationale**: Existing pages depend on `--color-*`. The two namespaces do not collide, so both can live in `:root` during the migration window. Removing or rewriting `tokens.css` now would restyle existing pages — out of scope.

## Open questions

None. All `NEEDS CLARIFICATION` resolved.
