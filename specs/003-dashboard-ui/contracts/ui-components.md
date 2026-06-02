# UI Contract: Dashboard component inventory

**Feature**: 003-dashboard-ui | **Date**: 2026-06-02

The "interface" a UI feature exposes is its **component tree and props**. This contract
fixes the components `/speckit-tasks` must produce, their props, and the one-component-
per-file mapping. All components are Client Components in the dashboard subtree; the
route `page.tsx` is a thin Server Component shell (Principle VII). Each `.tsx` has a
co-located `*.module.css` and, where listed, a co-located test.

## File layout (target)

```text
apps/web/src/app/(app)/dashboard/page.tsx          # thin Server shell: metadata + <DashboardPageClient/>
apps/web/src/features/dashboard/
├── DashboardPageClient.tsx                         # "use client" root; composes the bento
├── components/
│   ├── DashboardTopNav.tsx                         # brand + nav + search + bell + user
│   ├── DashboardHero.tsx                           # greeting band + quick actions + revenue feature
│   ├── QuickActionButton.tsx                       # one routing button
│   ├── SectionHead.tsx                             # tile header (title/sub/icon/action)  [authored — missing in handoff]
│   ├── AgendaTile.tsx                              # "Today's Snapshot"
│   ├── AgendaRow.tsx                               # one appointment row
│   ├── KpiTile.tsx                                 # Treatments / Active Patients
│   ├── TreatmentMixTile.tsx                        # donut + legend (gap/placeholder)
│   ├── RevenueTile.tsx                             # progress ring + sparkline (gap/placeholder)
│   ├── ActionItemsTile.tsx                         # wraps ActionGroup(s) (gap/placeholder)
│   ├── ActionGroup.tsx                             # labelled list w/ count + CTA  [authored — missing in handoff]
│   ├── BirthdaysTile.tsx                           # (gap/placeholder)
│   ├── FollowupsTile.tsx                           # (gap/placeholder)
│   ├── Legend.tsx                                  # color-swatch legend rows  [authored — missing in handoff]
│   └── charts/
│       ├── Sparkline.tsx                           # SSR-safe (useId, pure points)
│       ├── Donut.tsx
│       ├── ProgressRing.tsx
│       └── SplitBar.tsx
├── atoms/
│   ├── Icon.tsx                                    # line-icon set (path table)
│   ├── Avatar.tsx                                  # initials bubble
│   ├── Delta.tsx                                   # up/down pill
│   └── StatusChip.tsx                              # status pill (uses appointmentStatusToChip)
├── hooks/
│   ├── useDashboardMetrics.ts
│   ├── useDashboardAgenda.ts
│   ├── useDashboardActivity.ts
│   └── useCountUp.ts                               # reduced-motion aware
└── skeletons/
    ├── AgendaTileSkeleton.tsx
    └── KpiTileSkeleton.tsx
```

Pure, non-React logic extracted to `packages/utils/src/dashboard/`:
`chartGeometry.ts` (sparkline/donut/progress/split math), `appointmentStatusToChip.ts`,
`initials.ts`, `minutesBetween.ts`, `countUpValue.ts` (easing math). All with Jest tests.

## Authored components (missing from the handoff — props inferred from call sites)

### `SectionHead`

`{ titleKey: string; subKey?: string; icon: IconName; actionKey?: string; onAction?: () => void }`
Renders the tile's title (display font), optional subtitle, leading icon, and an
optional trailing text action. No data fetching.

### `ActionGroup`

`{ labelKey: string; tone: TokenColor; count: number; items: ActionGroupItem[] }`
where `ActionGroupItem = { id: string; primary: string; meta: string; initials: string;
ctaKey: string; onCta?: () => void }`. Renders a labelled, counted list of rows each
with an avatar, primary/meta text, and a CTA button. Used only by `ActionItemsTile`.

### `Legend`

`{ items: { color: TokenColor; labelKey: string; value: number | string }[] }`
A horizontal/vertical set of color-swatch + label + value rows. Pure presentational.

## Prop contracts for the ported primitives

- **`Icon`** `{ name: IconName; size?: number; stroke?: number; title?: string }` —
  `IconName` is a string-literal union over the path table keys (no `any`); decorative
  icons get `aria-hidden`, meaningful ones get `title`.
- **`Avatar`** `{ initials: string; color?: TokenColor; size?: number; ring?: boolean }`.
- **`Delta`** `{ value: number; suffix?: string }` — green up / terra down; hidden when
  `value` is undefined (gap KPIs).
- **`StatusChip`** `{ status: AppointmentStatus }` — internally calls
  `appointmentStatusToChip` (D7); never branches inline.
- **`Sparkline`** `{ data: number[]; color?: TokenColor; width?: number; height?: number;
fillArea?: boolean; titleKey?: string }` — gradient id from `useId()`; points from
  `sparklinePoints` util; draw animation client-only and reduced-motion-gated.
- **`Donut`** `{ segments: { value: number; color: TokenColor; labelKey: string }[];
size?; thickness?; gap? }` — geometry from `donutSegments`; center via `children`.
- **`ProgressRing`** `{ value: number; max: number; … }` — fraction via `progressFraction`.
- **`SplitBar`** `{ parts: { value: number; color: TokenColor; labelKey: string }[] }` —
  widths via `splitBarPercents`.

## Token & class crosswalk (Heartwood ↔ M7.5)

Document in implementation: `--terra/--sage/--sand/--mist/--gold/--clay` (Heartwood
accents) and `--canvas/--surface*/--ink*/--line*` (Heartwood neutrals) are defined in a
dashboard-scoped tokens stylesheet under the dashboard root class. Where a Heartwood
token has a direct M7.5 equivalent (e.g. ink/clay), alias rather than duplicate. The
`.cm-root`, `.cm-num`, `.cm-rise`, `.cm-fade`, `.cm-scroll`, `.cm-lift` helper classes
become module/global dashboard classes (not inline styles).

## Accessibility contract

- Each chart exposes a text alternative (`<title>`/`aria-label`) carrying its value
  (FR-109); status/delta are not conveyed by color alone.
- Every interactive element (nav items, quick actions, agenda rows if clickable, CTAs,
  retry buttons) is a real `<button>`/`<a>` with a visible focus ring and reachable by
  keyboard (FR / SC-003).
- Hover-only affordances from the prototype (mouse-enter/leave background swaps) become
  CSS `:hover`/`:focus-visible` in the module, not JS handlers.
