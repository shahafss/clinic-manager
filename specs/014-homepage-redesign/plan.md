# Implementation Plan: Homepage Redesign — Plum & Crimson Pastel Bands

**Branch**: `014-homepage-redesign` | **Date**: 2026-12-02 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/014-homepage-redesign/spec.md` (approved by the owner 2026-12-02)

## Summary

Replace the Heartwood-styled marketing homepage (`apps/web/src/app/[locale]/(marketing)/page.tsx`) with the owner-approved "Plum & Crimson pastel bands" page: hero with a hanging weekly-calendar image, patient-record and WhatsApp-reminder bands, demo-data notice, treatment-types row, capabilities, security & privacy, FAQ and a plum footer, Hebrew-first and right-to-left with an English mirror. The page stays a server-rendered Server Component (constitution VII, FR-036). The new Plum & Crimson design-system tokens (`--pc-*` CSS variables → Tailwind `pc` colours, `font-pc` = Rubik via `next/font`) carry the new look (constitution v1.4.0); the deprecated Heartwood layer is untouched. The shared `AppHeader` keeps its signed-in markup and gets a new `GuestHeader` child. The approved "bands slide" scroll entrance is CSS driven and armed by one small client script, so content is visible without scripts and nothing moves under reduced motion. Product screens are images exported from the approved mockups. Two legal pages are built but stay unpublished (404, no links) until the owner supplies the text. All old marketing copy, including the invented claims, is deleted from the message files.

## Technical Context

**Language/Version**: TypeScript 5.7 (strict), React 18.3, Next.js 14.2.35 (App Router), Node 20+

**Primary Dependencies**: next-intl 4.12 (messages, `getTranslations`, locale routing), Tailwind CSS 3.4 (Preflight disabled), `next/font/google` (Rubik), `next/image` (`getImageProps` for art direction), `@tanstack/react-query` via the existing `useCurrentUser` hook. **No new runtime dependencies.** Design tooling only: Playwright (pinned, run with `pnpm dlx`, outside the repo's dependency graph) to export the four product-screen images.

**Storage**: N/A (no database or API change, FR-037). Content in `apps/web/messages/{he,en}.json`; images in `apps/web/src/features/marketing/assets/` (static imports).

**Testing**: Jest (`packages/utils`, new `marketing` module); Cypress 13 E2E (`apps/web/cypress/e2e`). Per the owner's standing rule, every test task is asked about before it is written or run, and only the minimum is run.

**Target Platform**: Current evergreen browsers (same as the product), phones from 360px to desktops ≥ 1920px; deployed on Vercel.

**Project Type**: Web application (pnpm/Turborepo monorepo); this feature touches `apps/web` and `packages/utils` only.

**Performance Goals**: LCP ≤ 2.5s on a typical mobile connection; Lighthouse performance / accessibility / SEO no lower than the current homepage's baseline (SC-007). Animations transform/opacity only, under 1s per band.

**Constraints**: Server-rendered HTML for `/`, `/en` and the legal pages (static generation not required; no route is static today, research R17); content visible without JS (FR-036); no sideways scroll at any width, including mid-animation (FR-030, FR-035); WCAG 2.1 AA (FR-033); no inline styles, no new CSS Modules (constitution VII); signed-in screens unchanged (SC-009); no invented legal text (FR-010b); git is the owner's (no commits/branches by the agents).

**Scale/Scope**: 1 page rebuilt, 2 legal pages added (gated), 1 shared header branch restyled, ~15 new components, ~90 message keys per locale, 4 images, 3 small pure utils.

## Constitution Check

_GATE: Must pass before Phase 0 research. Re-checked after Phase 1 design (below)._

| Principle | Status | How this plan complies |
|---|---|---|
| I. Direct, complete code | PASS | Tasks name exact files; implementer delivers complete files. |
| II. Separation of concerns (NON-NEGOTIABLE) | PASS | Only three pieces of non-trivial logic exist: `isAppRoute`, `hasLegalPage` and `isAtPageEnd` → `packages/utils/src/marketing/` (research R10). Entrance timing/sides are CSS, not JS math. Copyright year uses the existing `date.getCurrentYear()`. |
| III. SOLID & simplicity | PASS | One section = one component; no section framework, no animation library, no CMS. `ScrollEntrance` is a single effect. |
| IV. Type safety (NON-NEGOTIABLE) | PASS | No `any`; message keys are NOT type-checked today (next-intl 4 `AppConfig` is not augmented; `src/global.d.ts` uses the v3 `IntlMessages` mechanism), so a one-off key check (T035a) replaces type safety for keys, and legal-page messages are validated with Zod (T036); `Locale` from `@clinic/shared`; no casts planned (the existing `useLocale() as Locale` in `AppHeader` is left as is, not extended). |
| V. Test-backed delivery (NON-NEGOTIABLE) | PASS (with owner-approval gating) | Jest for both new utils; one new Cypress spec for the homepage/legal/guest-header flows; affected existing specs updated or retired (R12). Test tasks are marked `[ASK]`: the coordinator asks the owner before delegating each. |
| VI. Multi-tenant isolation | N/A | No backend change. |
| VII. Component & styling discipline | PASS (constitution v1.4.0) | Marketing pages are Server Components; client components only for the header, the footer's account links and the entrance script. One component per `.tsx`. Tailwind only, no new `*.module.css`, no inline styles (the existing `FadeInOnScroll` inline style is deleted with the component). New UI maps to the Plum & Crimson tokens (`--pc-*`, Tailwind `pc`, `font-pc`) as v1.4.0 requires; this feature creates them. Heartwood is not extended. The spec names the screens moved to Plum & Crimson (homepage, legal pages, guest header). |
| Build gate | PASS | `pnpm turbo run typecheck` + tests + `pnpm turbo run build` are the last phase's tasks. Client components import `@clinic/utils` only by subpath (`@clinic/utils/marketing`, `@clinic/utils/date`): the root barrel re-exports `storage`, which imports `node:crypto`. `getTranslations` stays in Server Components. |

**Post-design re-check (after research.md, data-model.md, contracts/)**: unchanged — the design added no API, no new dependency, no inline styles; there are no styling deviations after the v1.4.0 amendment; the remaining Complexity Tracking rows are the footer client island and the Cypress spec location.

## Project Structure

### Documentation (this feature)

```text
specs/014-homepage-redesign/
├── spec.md              # approved spec
├── plan.md              # this file
├── research.md          # Phase 0 decisions R1–R17
├── data-model.md        # messages, tokens, images, sections
├── quickstart.md        # how to run and check
├── contracts/
│   └── ui-contract.md   # routes, anchors, landmarks, test hooks, behaviour
├── checklists/requirements.md
└── tasks.md             # /speckit-tasks output
```

### Source Code (repository root)

```text
apps/web/
├── messages/
│   ├── he.json                          # marketing.* replaced; header.guest.* added; old guest keys deleted; legal.* when supplied
│   └── en.json                          # same keys
├── tailwind.config.ts                   # + colors.pc.*, fontFamily.pc
├── src/
│   ├── styles/
│   │   ├── globals.css                  # + @import './design-system/plum-crimson.css'
│   │   └── design-system/plum-crimson.css  # NEW: --pc-* tokens, entrance CSS, smooth-scroll
│   ├── app/[locale]/
│   │   ├── layout.tsx                   # + Rubik next/font variable on <body>
│   │   └── (marketing)/
│   │       ├── layout.tsx               # overflow-x-clip wrapper + MarketingFooter
│   │       ├── page.tsx                 # generateMetadata + section composition + <ScrollEntrance/>
│   │       ├── privacy/page.tsx         # NEW, gated (notFound until available)
│   │       └── terms/page.tsx           # NEW, gated
│   ├── components/AppHeader/
│   │   ├── AppHeader.tsx                # guest branch → <GuestHeader/>; app-route loading rule
│   │   ├── GuestHeader.tsx              # NEW
│   │   └── MobileNavDrawer.tsx          # guest branch restyled + new links
│   ├── components/FadeInOnScroll/       # DELETED (only consumer was the old homepage)
│   └── features/marketing/
│       ├── assets/                      # NEW: 4 exported product-screen PNGs (static imports)
│       ├── richText.tsx                 # NEW: shared rich-text tag map (<b>, <ltr>)
│       ├── legalSchema.ts               # NEW: Zod schema for legal-page messages
│       ├── content.ts                   # REPLACED: treatment-type keys/tints, capability/security/faq key lists
│       ├── legal.ts                     # NEW: LEGAL_PAGES_AVAILABLE
│       └── components/
│           ├── Wordmark/Wordmark.tsx            # NEW (teal mark + {marketing.wordmark}); variants for header/footer
│           ├── AngledShapes/AngledShapes.tsx    # NEW per-section decorative SVG shapes (aria-hidden)
│           ├── Hero/Hero.tsx                    # REWRITTEN
│           ├── Hero/HeroCalendar.tsx            # NEW <picture> via getImageProps (week / phone crop)
│           ├── FeatureBand/FeatureBand.tsx      # NEW text + screen band (record, reminders)
│           ├── DemoNotice/DemoNotice.tsx        # NEW
│           ├── TreatmentTypes/TreatmentTypes.tsx       # NEW
│           ├── TreatmentTypes/TreatmentTypeCard.tsx    # NEW
│           ├── Capabilities/Capabilities.tsx           # NEW
│           ├── Capabilities/CapabilityCard.tsx         # NEW
│           ├── Security/Security.tsx                   # NEW
│           ├── Security/SecurityPoint.tsx              # NEW
│           ├── Faq/Faq.tsx                             # NEW (<details>/<summary>)
│           ├── Faq/FaqItem.tsx                         # NEW
│           ├── MarketingFooter/MarketingFooter.tsx     # NEW (replaces SiteFooter)
│           ├── MarketingFooter/FooterAccountLinks.tsx  # NEW client island
│           ├── LegalPage/LegalPage.tsx                 # NEW shared legal layout
│           ├── ScrollEntrance/ScrollEntrance.tsx       # NEW client, renders null
│           ├── Hero/HeroComposition.tsx, Hero/HeroCta.tsx, FeatureGrid/, FeatureCard/, SiteFooter/   # DELETED
│           └── MarketingIcon/MarketingIcon.tsx           # NEW: the reference's 10 line icons (6 capabilities, 4 security) as inline SVG paths, keyed by name, aria-hidden
└── cypress/e2e/
    ├── homepage-redesign.cy.ts          # NEW (asked first)
    ├── marketing-homepage.cy.ts, home-hero.cy.ts, feature-grid-bento.cy.ts, fade-in-on-scroll.cy.ts   # RETIRED
    └── global-header.cy.ts, site-header-v2.cy.ts, smoke.cy.ts, language-switch.cy.ts,
        locale-persistence.cy.ts, rtl-layout.cy.ts, routing-flattening.cy.ts                         # UPDATED where they hit removed guest-header/homepage content

packages/utils/src/
├── index.ts                             # + export * as marketing from './marketing'
(packages/utils/package.json exports    # + "./marketing" subpath)
└── marketing/
    ├── index.ts
    ├── isAppRoute.ts (+ .test.ts)       # NEW
    ├── isAtPageEnd.ts (+ .test.ts)      # NEW
    └── hasLegalPage.ts (+ .test.ts)     # NEW

apps/web/.impeccable/mocks/export/export_screens.mjs   # NEW design tooling (untracked folder, like the mockups)
```

**Structure Decision**: Existing monorepo layout. Homepage sections live in `apps/web/src/features/marketing/components/` (where the current homepage lives), the shared header stays in `apps/web/src/components/AppHeader/`, tokens in `apps/web/src/styles/design-system/`. Pure logic in `packages/utils/src/marketing/`.

## Key Design Decisions (details in research.md)

1. **Plum & Crimson design-system tokens** (R1, constitution v1.4.0): `--pc-*` variables + Tailwind `pc` colours + `font-pc`; Heartwood untouched (deprecated). Links/text on the ice ground use teal-ink for AA contrast (R13).
2. **Rubik via `next/font`** in the root locale layout so the guest header on `/login` and `/signup` also gets it (R2).
3. **Server-rendered Server Component page** (static generation not required, R17); client code limited to header, footer account links and the entrance script (R3). FAQ via native `<details>`.
4. **Guest header split out** of `AppHeader`; signed-in markup unchanged; on app routes the loading frame is the signed-in header, never the marketing one (R4). Residual: 78px guest vs 64px app header height swap for signed-in visitors on the homepage (R5).
5. **No account button in the hero** (per approved reference); account actions in header and footer; footer swaps to a dashboard link for signed-in visitors (R6).
6. **Scroll entrance** = CSS states under `html.pc-sr` + `prefers-reduced-motion: no-preference`, armed by `ScrollEntrance`; already-visible sections shown without animation; page clipped with `overflow-x: clip` (R7).
7. **Images** exported at 2× from the mockups with pinned Playwright; `next/image` static imports; `<picture>` art direction for the phone crop (R8).
8. **Copy** replaces the whole `marketing` namespace; wordmark one key per locale; `title.absolute` to drop the English layout suffix (R9).
9. **Legal pages gated** by `LEGAL_PAGES_AVAILABLE` + `notFound()`; links hidden until published (R11).
10. **Tests** asked first; old homepage specs retired; guest-header specs updated (R12).

## Implementation Phases (tasks.md expands these)

1. **Setup & baseline** — record Lighthouse baseline of the current homepage; export the four images into `src/features/marketing/assets/`.
2. **Foundation** — tokens + Tailwind mapping + Rubik; `packages/utils` marketing helpers; message skeletons (he/en) with old marketing keys deleted; `Wordmark`, `AngledShapes`; marketing layout clip wrapper; metadata.
3. **US1 (P1) page structure** — Hero, record/reminders bands, demo notice, treatment types, capabilities, security, FAQ, footer, guest header + drawer, anchors.
4. **US2 (P1) honesty** — copy audit of both message files, metadata and image content against FR-021–FR-024; delete leftover components/keys.
5. **US3 (P2) responsive** — phone/tablet layouts, phone calendar crop, drawer, overflow checks.
6. **US4 (P2) English + RTL mirror** — English translations, LTR mirror of shapes/sides, `<bdi>` fragments.
7. **US5 (P3) signed-in** — footer account swap, app-route loading rule.
8. **US6 (P3) rename** — verify single-source wordmark incl. metadata.
9. **Scroll entrance (FR-035)** — CSS + `ScrollEntrance`.
10. **Legal pages (FR-010a/b)** — routes, layout, gating; **blocked on owner text for completion**.
11. **Tests [ASK]** — Jest utils; Cypress new spec; existing specs retired/updated.
12. **Polish & gates** — a11y pass, Lighthouse vs baseline, typecheck, build.

## Risks & Open Points

| Risk / open point | Mitigation / owner |
|---|---|
| Legal text not yet supplied → feature cannot complete (FR-010b) | Pages built and gated; completion task blocked on owner. |
| Two approved Hebrew lines may overstate (password "מוצפנת" vs bcrypt hash; "רק אתם") — R16 | Owner question at the gate; English drafted accurately meanwhile. |
| Header height: 78px guest bar kept (owner, 2026-12-02); auth pages become 14px taller than the window, accepted until their re-skin; signed-in visitors on `/` see the page move up 14px once when the app header replaces the guest header (R5) | Auth pages: accepted. Homepage shift: open residual against US5-2, raised again at the gate. |
| Entrance of bands already on screen at load (R7) | Slide in, as in the mockup (owner, 2026-12-02). |
| Marketing routes are not static (R17) | SSR meets FR-036; static is a separate small task after this feature (owner, 2026-12-02). |
| Language switch shows "עברית" on the English page | Allowed SC-004 exception (owner, 2026-12-02). |
| Signed-in loading frame on app routes shows the signed-in nav without user pieces instead of "Features/About" (R4) | Accepted by the owner, 2026-12-02. |
| Rubik preloaded on app routes (~45 KB) (R2) | Accepted by the owner (keep preload), 2026-12-02. |
| Product images show features the app lacks (accepted in spec Assumptions) | Demo-data notice stays (FR-006). |
| Cypress full-suite flakiness is pre-existing (memory: ~23/38 failures) | Run only the new/updated specs, with the owner's approval. |

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|---|---|---|
| `FooterAccountLinks` is a client island inside a `(marketing)` page (Principle VII: marketing pages "MUST NOT depend on client-only state") | FR-019 requires signed-in visitors to see a dashboard link in place of the footer's account actions; sign-in state is only known client-side (access token in memory). | The sign-in state is only reliably known client-side (the access token lives in memory; cookies only indicate a session), and the header that already handles it is a client component. The page itself does not depend on the state: the server HTML is complete with the guest links (correct for every crawler and no-JS visitor); only this one link row swaps after hydration. The deleted `HeroCta` used the same pattern. |
| New Cypress spec lives in `apps/web/cypress/e2e/`, not co-located with a component (Principle VII "Tests … MUST be co-located") | The project's Cypress `specPattern` is `cypress/e2e/**/*.cy.ts` and every existing spec lives there; the spec covers a multi-page flow (homepage, legal routes, auth pages), not one component. | Co-locating would need a config change and break the established convention for a single feature. |
