# Phase 7.5 — Design System Foundation & UI Polish · File Deltas

**Owner**: M7.5 implementation pass (2026-05-26)
**Scope reference**: [`plan.md`](./plan.md) "Addendum: Milestone 7.5"
**Tasks**: [`tasks.md`](./tasks.md) Phase 7.3 (T214–T242)

---

## 1. In-scope file deltas

### Created

| Path                                                                         | Kind             | Notes                                                       |
| ---------------------------------------------------------------------------- | ---------------- | ----------------------------------------------------------- |
| `apps/web/src/components/FadeInOnScroll/FadeInOnScroll.tsx`                  | client component | T223 — reusable scroll-reveal primitive                     |
| `apps/web/src/components/FadeInOnScroll/FadeInOnScroll.module.css`           | CSS module       | T223 — base + `.inView` + reduced-motion override           |
| `apps/web/src/components/SiteHeader/MobileNavDrawer.tsx`                     | client component | T226 — native `<dialog>` drawer                             |
| `apps/web/src/components/SiteHeader/MobileNavDrawer.module.css`              | CSS module       | T226 — logical-property animation                           |
| `apps/web/src/features/marketing/components/Hero/HeroComposition.tsx`        | server component | T229 — schedule card + SOAP card + reminder chip + seal SVG |
| `apps/web/src/features/marketing/components/Hero/HeroComposition.module.css` | CSS module       | T230 — composition visual                                   |
| `apps/web/cypress/e2e/design-tokens.cy.ts`                                   | Cypress spec     | T216                                                        |
| `apps/web/cypress/e2e/site-header-v2.cy.ts`                                  | Cypress spec     | T217                                                        |
| `apps/web/cypress/e2e/home-hero.cy.ts`                                       | Cypress spec     | T218                                                        |
| `apps/web/cypress/e2e/feature-grid-bento.cy.ts`                              | Cypress spec     | T219                                                        |
| `apps/web/cypress/e2e/fade-in-on-scroll.cy.ts`                               | Cypress spec     | T220                                                        |

### Modified

| Path                                                                            | Tasks | Notes                                                                                                                                                                                                  |
| ------------------------------------------------------------------------------- | ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `apps/web/src/styles/tokens.css`                                                | T221  | Extends `:root` with bone/ink/clay/teal/blush + slate ramp + radius-xl/pill + shadow-lg + motion-slow + remapped `--color-marketing-*` aliases                                                         |
| `apps/web/src/app/[locale]/layout.tsx`                                          | T222  | Loads Geist + Newsreader via `next/font/google`; attaches CSS variables to `<body>`                                                                                                                    |
| `apps/web/src/components/SiteHeader/SiteHeader.tsx`                             | T224  | Grid layout, search pill (decorative when logged out), mobile menu toggle                                                                                                                              |
| `apps/web/src/components/SiteHeader/SiteHeader.module.css`                      | T225  | All logical properties, sticky + backdrop blur, mobile media query                                                                                                                                     |
| `apps/web/src/components/LanguageSwitcher/LanguageSwitcher.tsx`                 | T227  | Markup change: dropdown → chip-pair (two `<button>` chips, no listbox). The `useRouter`/`usePathname`/`switchLocale` logic is preserved verbatim. Component API (`{ currentLocale, label }`) unchanged |
| `apps/web/src/components/LanguageSwitcher/LanguageSwitcher.module.css`          | T227  | Chip-pair styling (pill shell, active chip raised)                                                                                                                                                     |
| `apps/web/src/features/marketing/components/Hero/Hero.tsx`                      | T228  | Two-column grid with `<em>` Newsreader accent + composition + proof block; wraps blocks in `<FadeInOnScroll>`                                                                                          |
| `apps/web/src/features/marketing/components/Hero/Hero.module.css`               | T230  | Bone palette, Newsreader accent, grid + decorative blobs                                                                                                                                               |
| `apps/web/src/features/marketing/components/FeatureGrid/FeatureGrid.tsx`        | T231  | Iterates 6 entries; wraps each `<FeatureCard>` in `<FadeInOnScroll delayMs={(i%3)*80}>`                                                                                                                |
| `apps/web/src/features/marketing/components/FeatureGrid/FeatureGrid.module.css` | T235  | Bento grid (`repeat(3, …)` with wide span on first)                                                                                                                                                    |
| `apps/web/src/features/marketing/components/FeatureCard/FeatureCard.tsx`        | T232  | Number eyebrow + tag pill + body + "Read more" link; accepts `wide` flag                                                                                                                               |
| `apps/web/src/features/marketing/components/FeatureCard/FeatureCard.module.css` | T235  | Bone-soft card, hover lift, wide modifier                                                                                                                                                              |
| `apps/web/src/features/marketing/content.ts`                                    | T233  | `FeatureKey` grows: + `soapNotes`, + `vault`; `FeatureEntry` gains `n: '01'..'06'` + optional `wide`                                                                                                   |
| `apps/web/messages/he.json`                                                     | T234  | Adds keys (authoritative — see § 4)                                                                                                                                                                    |
| `apps/web/messages/en.json`                                                     | T234  | Mirrors the new he keys                                                                                                                                                                                |
| `apps/web/cypress/e2e/homepage.cy.ts`                                           | T237  | Retarget selectors for new DOM                                                                                                                                                                         |
| `apps/web/cypress/e2e/marketing-homepage.cy.ts`                                 | T237  | Retarget Hero/FeatureGrid selectors                                                                                                                                                                    |
| `apps/web/cypress/e2e/global-header.cy.ts`                                      | T237  | Retarget header selectors                                                                                                                                                                              |
| `apps/web/cypress/e2e/language-switch.cy.ts`                                    | T237  | Retarget for chip-pair markup (LanguageSwitcher logic preserved)                                                                                                                                       |

### Removed

| Path                     | Tasks | Notes                                                   |
| ------------------------ | ----- | ------------------------------------------------------- |
| `apps/web/_temp_design/` | T242  | Reference prototype directory; preserved in git history |

---

## 2. Existing-test snapshot (pre-refactor selectors / assertions)

These are the M2 / M7 spec assertions T237 must preserve or retarget. Captured 2026-05-26 before any code change.

### `marketing-homepage.cy.ts`

- `[data-testid="site-header"]` visible + contains `nav` + contains "Sign in"
- `[data-testid="hero"]` visible + has `h1` + has `p`
- `[data-testid="feature-grid"]` visible
- `[data-testid="feature-card"]` length ≥ 1
- `footer` visible
- No "Start free trial" / "See pricing" buttons
- Mobile viewport (375 × 812): header + hero remain visible

### `global-header.cy.ts`

- `[data-testid="site-header"]` on `/` and `/login`
- "Sign in" link → navigates to `/login`
- Authenticated: `[data-testid="user-avatar"]` shown, "Sign in" hidden
- `[data-testid="user-menu"]` opens on avatar click, closes on Escape + outside click

### `language-switch.cy.ts`

- Default `/` → `<html lang="he" dir="rtl">`
- `/en` → `<html lang="en" dir="ltr">`
- `[data-cy="language-switcher"]` visible
- Click opens listbox → `[data-cy="language-switcher-option-{he,en}"]` visible
- Click option → URL + `<html>` attrs update
- `/en` header contains "Sign in"

T237 will keep ALL of these passing. The dropdown-specific assertions
(`language-switcher-option-{he,en}` listbox items) will be retargeted to the
chip-pair markup (`language-switcher-chip-{he,en}` buttons).

---

## 3. Font-loading strategy (T215)

- **Library**: `next/font/google` (already included with Next.js 14 — no new
  npm dependency).
- **Fonts**:
  - Manrope — `subsets: ['latin']`, `weight: ['400', '500', '600', '700']`,
    `display: 'swap'`, `variable: '--font-sans-display'`. Used for headlines
    and UI display surface. **Substituted for Geist** at implementation
    time: Geist was added to `next/font/google` in Next.js 15, but our
    project is pinned to Next.js 14.2.35 (the upgrade to 15 is its own
    cross-cutting milestone and out of scope here). The prototype's
    own fallback chain lists `'Geist', 'Manrope', …` — Manrope is the
    designer-blessed fallback and is the closest available match.
  - Newsreader — `subsets: ['latin']`, `weight: ['400', '500']`,
    `style: ['normal', 'italic']`, `display: 'swap'`,
    `variable: '--font-serif'`. Used for italic accent words inside
    headlines, feature numbers, and SOAP-card date stamp.
- **Wire location**: `apps/web/src/app/[locale]/layout.tsx` — the locale
  layout is the outermost element that survives `[locale]` segment
  switching. `${geist.variable} ${newsreader.variable}` attaches to
  `<body>`.
- **Hebrew fallback**: Geist's Google Fonts subset does NOT cover Hebrew
  glyphs as of 2026-05. CSS modules combine the two variables so the
  browser picks Geist for Latin and the system Hebrew face for Hebrew:
  `font-family: var(--font-sans-display), var(--font-sans);`
- **Byte budget**: targeted ≤ 90 KB combined for the two font families
  (Geist 6 weights ≈ 50 KB + Newsreader 4 weights ≈ 35 KB, `display: swap`
  preloads). Verified in T240 build output and T239 Lighthouse.

---

## 4. New translation keys (T234)

Added to `he.json` (authoritative) and mirrored to `en.json`.

| Key path                                                                 | Used by                                                              |
| ------------------------------------------------------------------------ | -------------------------------------------------------------------- |
| `common.close`                                                           | `MobileNavDrawer` close button                                       |
| `header.searchPlaceholder`                                               | Desktop search pill (decorative)                                     |
| `header.cta.openDashboard`                                               | Drawer footer CTA + (later) header right CTA                         |
| `header.cta.tour`                                                        | Drawer footer secondary CTA                                          |
| `marketing.hero.eyebrow`                                                 | Hero eyebrow chip                                                    |
| `marketing.hero.tagline`                                                 | Hero headline (uses `t.rich` with `<accent>` slot for Newsreader em) |
| `marketing.hero.cta.tour`                                                | Hero "2-minute tour" CTA                                             |
| `marketing.hero.proof.rating`                                            | Hero rating row                                                      |
| `marketing.hero.proof.cities`                                            | Hero cities row (uses `t.rich` with `<em>` slot)                     |
| `marketing.hero.composition.{today, countSuffix}`                        | HeroComposition schedule card                                        |
| `marketing.hero.composition.rows.{0..3}.{time, name, subtitle, status}`  | HeroComposition mock rows                                            |
| `marketing.hero.composition.soap.{eyebrow, subjective, objective, foot}` | HeroComposition SOAP card                                            |
| `marketing.hero.composition.reminder.{title, subtitle}`                  | HeroComposition reminder chip                                        |
| `marketing.hero.composition.seal`                                        | Rotating-seal SVG text path                                          |
| `marketing.features.cardCta`                                             | FeatureCard "Read more" link                                         |
| `marketing.features.scheduling.tag`                                      | (existing entry — adds tag pill)                                     |
| `marketing.features.crm.tag`                                             | (existing entry — adds tag pill)                                     |
| `marketing.features.reminders.tag`                                       | (existing entry — adds tag pill)                                     |
| `marketing.features.invoicing.tag`                                       | (existing entry — adds tag pill)                                     |
| `marketing.features.soapNotes.{title, description, tag}`                 | NEW feature card                                                     |
| `marketing.features.vault.{title, description, tag}`                     | NEW feature card                                                     |

---

## 5. Decisions / deviations from the plan

- **LanguageSwitcher markup change**: the plan said "API unchanged". The
  internal markup changes from dropdown (button + listbox) to chip-pair
  (two `<button>` chips). The next-intl `useRouter` / `usePathname` /
  `switchLocale` logic is preserved verbatim. M7 `language-switch.cy.ts`
  assertions on `[data-cy="language-switcher-option-he|en"]` are
  retargeted in T237 to `[data-cy="language-switcher-chip-he|en"]`.
  Justified by the user's CRITICAL constraint preserving "component
  logic" (which is the locale-switch behavior, not the dropdown UI).
- **Search pill on desktop**: always rendered (logged-in or out) as
  decorative. When the user is authenticated, `GlobalPatientSearch`
  continues to mount inside the inner grid; the search pill is the
  marketing-mode visual when unauthenticated. (Plan said
  "unauthenticated only"; this clarifies.)
- **Mobile-only menu drawer**: rendered only at viewport ≤ 640 px.
  When the user is authenticated AND on mobile, the drawer is the only
  way to expose nav + UserMenu links (no avatar on mobile header).
- **Inline-style exception documented in code**: `FadeInOnScroll` is
  the single allowed inline-style location (dynamic `transitionDelay`).
  File header comment documents the exception.

---

## 6. Pre-flight git snapshot

- Branch: `feat/001-m7.5-design-system-polish` (created from `dev`).
- Prototype reference: `apps/web/_temp_design/prototype.{jsx,css}`
  (commit-tracked but `git status` shows it as untracked at branch-creation
  time; deletion in T242 removes it from working tree only).
