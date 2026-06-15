# Implementation Plan: Treatment Types Page UI

**Branch**: `dev` (sub-phase) | **Date**: 2026-06-15 | **Spec**: this folder
**Input**: Claude Design prototype at `specs/_design_prototypes/treatment-types/`
**Active project phase**: Phase 009 — Production-Readiness (this is a UI sub-phase layered on the existing M4 Treatment Types backend).

## Summary

Replace the placeholder `/treatment-types` dashboard page with a production
implementation derived from the Claude Design prototype, wired to the **existing**
M4 Treatment Types REST API and React Query hooks. The prototype is a standalone
Babel/CDN React app using a mock design system (`DSP`,
`window.ClinicManagerDesignSystem_e0e9f9`) and inline styles; we extract its
structure into our Next.js App Router conventions, in-house Tailwind components,
custom SVG icons, and design-system tokens.

This is a **front-end-only** sub-phase. No Prisma, DTO, or controller changes —
the backend (`apps/api/src/treatment-types/*`) and shared Zod schemas
(`packages/shared/src/schemas/treatment-type.ts`) already exist and are the
source of truth for the data shape.

## Technical Context

**Language/Version**: TypeScript (strict), React 18, Next.js 14+ App Router
**Primary Dependencies**: @tanstack/react-query, Tailwind CSS, next-intl (he/en + RTL)
**UI library decision**: In-house Tailwind primitives on existing design-system
tokens. **Do NOT add lucide-react or shadcn/ui.** Icons come from the existing
custom set at `apps/web/src/components/ui/icons/*Icon.tsx`.
**Target route**: `apps/web/src/app/[locale]/(app)/treatment-types/page.tsx`
(note: the repo uses the `[locale]/(app)` route group, not `(dashboard)`)
**Data layer (existing, reuse)**: `features/calendar/api/useTreatmentTypes.ts`
exposes `useTreatmentTypeList`, `useTreatmentType`, `useCreateTreatmentType`,
`useUpdateTreatmentType`, `useDeactivateTreatmentType`.
**Testing**: Cypress E2E (web), co-located component tests; Jest for any new utils.

### Backend data shape (authoritative — from `@clinic/shared`)

| Prototype field | Real schema field      | Notes                                            |
| --------------- | ---------------------- | ------------------------------------------------ |
| `name`          | `name`                 | string, min 1                                    |
| `duration`      | `defaultDurationMin`   | int, positive                                    |
| `price` (₪)     | `defaultPriceCents`    | int cents, **nullable** — convert ₪↔cents in utils |
| `color`         | `colorHex`             | `/^#[0-9A-Fa-f]{6}$/` (6-digit only)             |
| `active`        | `isActive`             | boolean                                          |
| `sessions`      | — (does not exist)     | drives the Mix chart → **prune the chart**        |

## Hardcoded Constraints (from design tweaks → frozen)

The prototype ships a live tweaks panel (`TT_TWEAK_DEFAULTS`) with Layout /
Row-actions / Accent variants. We freeze a single variant and delete the rest:

- **Layout = List** → keep `TtRow` + `TtListHeader`; **drop** `TtTable`/`TtTableRow`
  and the mobile-only `TtCard` is replaced by a responsive list (or kept as the
  small-screen rendering of the same data — see T-013).
- **Row Actions = Inline, Edit-only** → keep only the "Edit" secondary button in
  the actions cell; **strip the Activate/Deactivate button**. Delete the Menu
  (`TtRowMenu`) and Hover-icon action variants.
- **Accent = Subtle** → render the small color-swatch dot next to the name; **no**
  left color strip, **no** tinted row background. (`accent === 'strip'`/`'tinted'`
  branches removed.)
- **Status control kept** → the Active/Inactive **switch stays interactive**,
  wired to `useUpdateTreatmentType({ isActive })`. (Deactivate-only via DELETE is
  not used here so the toggle can go both directions.)

## Component Pruning (not ported)

- `TtMix` (Treatment Mix donut + legend) — no `sessions` data; **remove entirely**.
- `TtDeviceToggle`, `TweaksPanel`/`TweakRadio`/`TweakSection`, `IOSDevice`,
  `ttUseFit` — prototyping scaffolding; **remove**.
- `TtNav` — the app already provides the dashboard chrome/nav; **do not port**.
- Variant code paths listed under Constraints above.

## Architecture & Extraction (target structure)

New feature folder `apps/web/src/features/treatment-types/`:

```
features/treatment-types/
  components/
    TreatmentTypesPageClient/      # owns page state (filter, modal open)
    TreatmentTypeListHeader/       # column header row (List layout)
    TreatmentTypeRow/              # single row: swatch, name, duration, price, switch, Edit
    TreatmentTypeFilter/           # All / Active / Inactive segmented control + counts
    TreatmentTypeEmptyState/       # empty list CTA
    TreatmentTypeModal/            # Add/Edit modal (TtModal)  ★ critical
    TreatmentTypeColorPicker/      # swatches + custom hex     ★ critical
  primitives/ (or reuse shared)    # Switch, Button, Modal shell, Field/Adorned input
```

Reuse the existing hooks in `features/calendar/api/useTreatmentTypes.ts` (do not
duplicate). The page shell stays a thin Server Component that renders
`TreatmentTypesPageClient`. The existing `features/calendar/components/
TreatmentTypeForm` + `TreatmentTypeList` are superseded by the new components and
should be removed once the page no longer imports them.

## Design-System Mapping (DSP → ours)

- `DSP.Button` → in-house `Button` (variants: primary/secondary/ghost/danger;
  sizes sm/md/lg) using token classes (`bg-terra`, `text-ink`, etc.).
- `DSP.IconButton` → in-house icon button.
- `DSP.Icon name="…"` → custom SVG icon components. Needed: `plus` (have),
  `edit`/pencil (have `PencilIcon`), **`check`**, **`close`/x**, **`leaf`** (empty
  state) — add the missing ones to `components/ui/icons/`.
- `DSP.Donut`, `DSP.Avatar` → not needed (Mix chart + Nav pruned).
- Inline `style={{…}}` + `var(--terra)`/`var(--ink)`/`var(--sage)`/`var(--line)` →
  Tailwind utility classes mapped to the same tokens
  (`apps/web/src/styles/design-system/*.css` + `tailwind.config.ts`).
- `color-mix(in srgb, …)` accents → Tailwind arbitrary values / CSS vars; keep the
  6-digit hex contract (no 3-digit shorthand — schema rejects it).
- RTL: use logical properties / Tailwind logical utilities (project is he/en).

## Animations

Prototype keyframes live in the `.html` `<style>` block: `ttPop` (modal entrance),
plus `cm-fade` / `cm-rise` referenced by name. Migrate into the existing
`apps/web/src/styles/design-system/animations.css` (and/or `tailwind.config.ts`
`keyframes`/`animation`), honoring the existing
`@media (prefers-reduced-motion: reduce)` guard.

## Constitution / CLAUDE.md Gate Check

| Rule                                              | Status | Note |
| ------------------------------------------------- | ------ | ---- |
| Dashboard = Client Components, thin Server shell   | PASS (target) | Current page violates this — fix in T-002 |
| Data via React Query only (no Server Actions)      | PASS   | Reuse existing hooks |
| One component per file                             | PASS (target) | Prototype packs many per file — split on extraction |
| Tailwind only; no inline styles / CSS Modules      | PASS (target) | Convert all prototype inline styles |
| No `any`, no needless casts                        | PASS   | Lean on shared Zod-inferred types |
| Pure logic (money/format) in `packages/utils`      | GATE   | ₪↔cents + duration/price formatters go in utils, not components |
| Tests required (Cypress + utils Jest)              | GATE   | See tasks T-016/T-017 |
| Build gate (`pnpm turbo run build`)                | GATE   | Final DoD — catches client/server boundary + bundling |

No violations requiring justification. The only "create new dependency" item
(shadcn/lucide) was explicitly rejected → in-house primitives.

## Phases

- **Phase 0 — Research**: none required; data model + contracts already exist
  (backend M4). Prototype reviewed; field mapping table above is the research output.
- **Phase 1 — Design**: captured in this plan + `tasks.md`. No new `data-model.md`
  / `contracts/` (reuse `packages/shared` + existing controller).
- **Phase 2 — Implementation**: see `tasks.md`.

## Risks / Watch-outs

- Price nullability: `defaultPriceCents` can be `null`; the modal's price field
  treats empty as invalid in the prototype — decide null vs 0 (default: allow
  blank → `null`, render "—").
- Color contract: schema is 6-digit hex only; the prototype's custom-hex input
  accepts 3-digit shorthand — clamp to 6 digits before submit.
- Removing `features/calendar` TreatmentType components: confirm no other importer
  (calendar appointment modal may reference the list/colors).
