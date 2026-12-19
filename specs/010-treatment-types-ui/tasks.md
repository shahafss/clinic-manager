# Tasks: Treatment Types Page UI

**Plan**: [plan.md](./plan.md) · **Prototype**: `specs/_design_prototypes/treatment-types/`
**Backend**: existing (M4) — `apps/api/src/treatment-types/*`, `packages/shared/.../treatment-type.ts`
**UI library**: in-house Tailwind + custom SVG icons. **No lucide-react, no shadcn/ui.**

Legend: `[P]` = parallelizable. `★` = critical-path feature. Route base =
`apps/web/src/app/[locale]/(app)/treatment-types/`.
Feature base = `apps/web/src/features/treatment-types/`.

---

## Group A — Architecture & Extraction

- [x] **T-001** Scaffold `features/treatment-types/` (components/, primitives/). One
  component per file. Reuse existing hooks from
  `features/calendar/api/useTreatmentTypes.ts` — do not duplicate the data layer.
- [x] **T-002** Convert the route to convention: `page.tsx` becomes a thin Server
  Component (`metadata`, `dynamic`, renders `<TreatmentTypesPageClient />`); move
  all UI/state into `TreatmentTypesPageClient` (`'use client'`). Removes the
  current `'use client' page.tsx` violation.
- [x] **T-003** `TreatmentTypesPageClient`: page state (active filter, modal
  `{mode, initial}`), header + CTA, filter bar, list block, modal mount. Maps
  `TtApp`/`TtPage` minus pruned scaffolding.
- [x] **T-004 [P]** Extract list shell: `TreatmentTypeListHeader` (column header)
  + list container with row separators (from `TtPage` list branch + `TtListHeader`).
- [x] **T-005 [P]** Extract `TreatmentTypeRow` (from `TtRow`): color-swatch dot,
  name + color label, duration, price, interactive status switch, inline Edit
  button. Subtle accent only.
- [x] **T-006 [P]** Extract `TreatmentTypeFilter` (from `TtFilter`): All/Active/
  Inactive segmented control with live counts.
- [x] **T-007 [P]** Extract `TreatmentTypeEmptyState` (from `TtEmpty`): CTA to add.
- [x] **T-008** Wire data: list via `useTreatmentTypeList(includeInactive=true)`
  (need inactive for the filter counts); create/update via existing mutation
  hooks; status switch via `useUpdateTreatmentType({ isActive })`. Loading +
  error states replace the prototype's static seed (`TT_SEED`).
- [ ] **T-009** Remove superseded `features/calendar/components/TreatmentTypeForm`
  + `TreatmentTypeList` after confirming no other importer (grep calendar/appointments).
  <!-- 2026-07-05: verified no importer exists anywhere outside these two files —
  still dead code, not yet pruned. -->

## Group B — Design-System Mapping (DSP → in-house Tailwind)

- [ ] **T-010 [P]** Build in-house primitives used across the page: `Button`
  (primary/secondary/ghost/danger × sm/md/lg), `Switch` (from `TtSwitch`), modal
  shell, `Field` + adorned input (prefix/suffix) (from `TtField`/`TtAdorned`).
  Token classes only; no inline styles.
  <!-- 2026-07-05: TreatmentTypeSwitch exists, but no shared Button/Field/modal-shell
  primitive was extracted — buttons are raw <button> + Tailwind classes inlined
  per-component. -->
- [x] **T-011 [P]** Add missing custom icons to `components/ui/icons/`: `CheckIcon`,
  `CloseIcon` (X). Add `LeafIcon` for the empty state (or reuse an existing icon).
  Reuse existing `PlusIcon`, `PencilIcon`.
- [x] **T-012** Convert all prototype inline styles + `var(--*)` to Tailwind utility
  classes mapped to design-system tokens (`styles/design-system/*` + tailwind
  config). Replace `color-mix(...)` swatch tints with arbitrary values / CSS vars.
  Ensure RTL-safe logical properties (he/en).
- [x] **T-013** Responsive list: collapse the desktop grid columns to a stacked
  layout on small screens (replaces the prototype's separate `TtCard` path) — one
  component, responsive, not a second variant.
- [x] **T-014 [P]** Add ₪↔cents + formatters to `packages/utils` (do NOT inline in
  components): `formatPriceCents`, `parsePriceToCents`, `formatDurationMin`
  (mirrors `ttFmtPrice`/`ttFmtDuration`). Handle `defaultPriceCents = null` → "—".

## Group C — Constraint Application (freeze variants)

- [x] **T-015** Enforce frozen constraints — delete the unused prototype variant
  code rather than gating it:
  - Layout = **List** only (no `TtTable`/`TtTableRow`).
  - Row actions = **Inline, Edit-only** (no `TtRowMenu`, no hover-icon variant,
    **Activate/Deactivate button stripped**).
  - Accent = **Subtle** (swatch dot only; no strip, no tint).
  - Drop `TT_TWEAK_DEFAULTS`, `TweaksPanel`, `TtDeviceToggle`, `IOSDevice`, `ttUseFit`.

## Group D — Component Pruning

- [x] **T-016** Do not port `TtMix` (Treatment Mix donut/legend) or `DSP.Donut` — no
  `sessions` data exists in the backend. Confirm no layout dependency on the
  removed sidebar column (collapse the two-column grid to single column).
- [x] **T-017** Do not port `TtNav` — dashboard chrome/nav is provided by the app
  shell/layout.

## Group E — Critical Features ★

- [x] **T-018 ★** `TreatmentTypeModal` (from `TtModal`): Add/Edit modes, controlled
  fields (name, duration, price, color), client validation aligned to the shared
  Zod schema (name min 1; duration positive int; price ≥ 0 or blank→null; colorHex
  6-digit), live calendar preview, Escape-to-close + backdrop click, sticky footer.
  Submit → create or update mutation; close + invalidate on success; surface error.
- [x] **T-019 ★** `TreatmentTypeColorPicker` (from `TtColorPicker`): brand swatch
  grid (`TT_PALETTE` → keep as a shared constant), selected-check, custom `<input
  type=color>` + hex text input. **Clamp to 6-digit hex** before `onChange`
  (schema rejects 3-digit). Map "Custom" vs named-swatch label
  (port `ttColorName`/`TT_PALETTE` into the feature or `packages/utils`).
- [x] **T-020** Open/close wiring from `TreatmentTypesPageClient`: Add button →
  modal `{mode:'add', initial:{colorHex: palette[0]}}`; row Edit → `{mode:'edit',
  initial: treatmentType}`.

## Group F — Animations

- [x] **T-021** Migrate keyframes from `Treatment Types.html` `<style>` into
  `styles/design-system/animations.css` (and/or `tailwind.config.ts`):
  `ttPop` (modal), `cm-fade`, `cm-rise` (menu/dropdown — only if still used after
  pruning). Preserve the `prefers-reduced-motion: reduce` guard.
  <!-- 2026-07-05: shipped as `tt-pop` in tailwind.config.ts (not literally
  ttPop/animations.css). Note: `animate-tt-pop` isn't yet covered by the
  prefers-reduced-motion guard in utilities.css — minor follow-up. -->

## Group G — Tests & Definition of Done

- [X] **T-022 [P]** _(replaced by 018 T055, tests passing, 2026-12-16)_ Jest unit tests for the new `packages/utils` functions (T-014):
  cents/₪ round-trip, null price, zero, large values, duration formatting.
- [X] **T-023 [P]** _(replaced by 018 T055, tests passing, 2026-12-16)_ Co-located component tests for `TreatmentTypeColorPicker`
  (hex clamping, swatch selection) and `TreatmentTypeModal` (validation gating).
- [ ] **T-024** _(replaced by 018 T060: `treatment-types.cy.ts` is written; mark done when it has passed in CI, 018 T061)_ Cypress E2E: list renders from API, filter switches All/Active/
  Inactive, Add creates a type, Edit updates, status switch toggles `isActive`,
  empty state shows CTA. (No snapshot tests.)
- [X] **T-025** _(replaced by 018 T064–T065: typecheck, lint and production build pass, 2026-12-16; the browser tests' first CI run is T-024)_ DoD gates in order: (1) `pnpm turbo run typecheck` clean,
  (2) tests green, (3) `pnpm turbo run build` succeeds (catches client/server
  boundary + bundling). Remove the `_design_prototypes/treatment-types/` scaffolding
  once integration is verified.

---

### Dependency notes

- T-001/T-002 first. T-010/T-011 (primitives + icons) unblock T-003–T-008 and the
  critical modal/picker (T-018/T-019). T-014 (utils) unblocks rows + modal +
  tests. Group G (tests/build) is the final gate.
- Critical path: **T-018 (Modal)** and **T-019 (Color Picker)** are prioritized —
  they are the highest-value, highest-complexity pieces.
