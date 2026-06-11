# Quickstart: Verify the Tailwind + Design System Setup

This phase is infrastructure only — there is no new UI to look at. Verification proves the toolchain compiles, the design tokens are live as Tailwind utilities, and **existing pages are unchanged**.

## Prerequisites

```bash
pnpm install            # picks up tailwindcss, postcss, autoprefixer in apps/web
```

## 1. Typecheck (Gate 1)

```bash
pnpm turbo run typecheck
```

Expect zero errors. `tailwind.config.ts` is typed with `import type { Config } from 'tailwindcss'`.

## 2. Production build (Gate 3 — authoritative)

```bash
pnpm turbo run build
```

Per CLAUDE.md §7 this is the only gate that catches Next.js bundling / PostCSS wiring problems. It must succeed and must still build every existing CSS-Modules page.

## 3. Tailwind compile sanity check (token theme is live)

Temporarily add a DS-backed utility to any element (e.g. `className="bg-terra text-surface"`), run the build, and confirm the class is emitted with the token value in the generated CSS:

```bash
pnpm --filter web build
grep -r "var(--terra)" apps/web/.next/static/css/ | head
```

You should see the `bg-terra` rule resolving to `var(--terra)`. **Remove the temporary class afterward** — this phase ships no UI changes.

(Alternative without a temporary edit: run `npx tailwindcss -i ./src/styles/globals.css -o /tmp/out.css` from `apps/web` and confirm the build completes and the token theme loads.)

## 4. Boundary check — existing pages unchanged

```bash
pnpm turbo run dev
```

- Open the dashboard, treatment-types, calendar, marketing, and auth pages.
- Confirm: identical layout, colors, focus rings (still blue `--color-focus`, NOT terracotta), cursors, and spacing.
- Rationale: Preflight is disabled and no global design-system element selectors were imported, so existing CSS-Modules output is untouched.

## What you should NOT see

- No restyled headings, margins, or borders on existing pages (Preflight off).
- No terracotta focus rings on existing pages (DS global `:focus-visible` not imported).
- No removed/edited `*.module.css` files.

## Files added/edited this phase

- `apps/web/tailwind.config.ts` (new)
- `apps/web/postcss.config.mjs` (new)
- `apps/web/src/styles/design-system/{colors,typography,spacing,animations,utilities}.css` (new)
- `apps/web/src/styles/globals.css` (edited — imports + `@tailwind` directives)
- `apps/web/package.json` (edited — devDependencies)
- `specs/001-clinic-management-platform/plan.md` and `CLAUDE.md` (governance docs)
- `.specify/memory/constitution.md` (recommended amendment — via `/speckit-constitution`)
