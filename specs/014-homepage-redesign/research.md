# Research: Homepage Redesign — Plum & Crimson Pastel Bands

**Feature**: `014-homepage-redesign` | **Date**: 2026-12-02 | **Spec**: [spec.md](./spec.md)

Each entry: Decision, Rationale, Alternatives considered. Codebase facts were read on branch `014-homepage-redesign` (cut from `dev`) on 2026-12-02.

---

## R1. Where the Plum & Crimson palette and Rubik live (constitution Principle VII)

**Decision**: Add the Plum & Crimson design-system token file `apps/web/src/styles/design-system/plum-crimson.css` that declares the palette as CSS custom properties prefixed `--pc-*` (`--pc-plum #3A2540`, `--pc-body #3B3640`, `--pc-crimson #C22450`, `--pc-crimson-hover #9E1A3F`, `--pc-teal #0C7C88`, `--pc-teal-ink #0A6470`, `--pc-teal-soft #D9F0F2`, `--pc-ice #E4F1F5`, `--pc-lavender #D8D2F2`, `--pc-mint #9BDCC6`, `--pc-yellow #F8E496`, `--pc-pink #F7BBD1`, `--pc-hair #E7E9EC`, `--pc-quiet #6A6470`, plus `--pc-shadow-card`, `--pc-shadow-surface`, `--pc-ease`), imported from `globals.css` next to the Heartwood files. `tailwind.config.ts` gets one new colour group `pc` (e.g. `bg-pc-ice`, `text-pc-plum`) and one font family `pc` (`font-pc`), both resolving to those variables. Heartwood tokens are not touched.

**Rationale**: Constitution v1.4.0 (amended 2026-12-02 at the owner's request) makes Plum & Crimson the design system for new UI and deprecates Heartwood. This feature creates that token layer; it applies it to the homepage, the two legal pages and the guest header (FR-011, FR-015), and later re-skin features extend it to the app. The neutral `pc` prefix (not "marketing") is chosen so the same tokens serve the app later without a rename.

**Alternatives considered**:
- Override Heartwood variables (`--ink`, `--terra`…) inside a `.marketing` scope: rejected — the same utility names would mean different colours in different places, and the signed-in header (which must stay Heartwood) renders above the homepage.
- Literal hex values in Tailwind arbitrary classes: rejected — scatters the palette, violates "tokens are the source of truth".
- Keep the constitution's Heartwood rule and justify a scoped exception: superseded — the owner chose the amendment (v1.4.0), since Heartwood is being deprecated.

## R2. Rubik typeface loading

**Decision**: Load Rubik with `next/font/google` in `apps/web/src/app/[locale]/layout.tsx`: `Rubik({ subsets: ['hebrew', 'latin'], weight: 'variable', display: 'swap', variable: '--font-rubik', fallback: ['system-ui', 'Arial', 'sans-serif'], adjustFontFallback: true })`, add the variable class to `<body>`, and expose it as Tailwind `font-pc`. Nothing else in the app uses it.

**Rationale**: The guest header (FR-017) is rendered by the root locale layout on the homepage, legal pages and the auth pages, so the variable must be available at that level. `next/font` self-hosts the files (no third-party request; satisfies the CSP `font-src 'self'`) and ships a metrics-adjusted fallback, which covers the "font fails to load → readable, no layout breakage" edge case. Next 14.2.35's font data confirms Rubik ships `hebrew` and `latin` subsets with a variable `wght` axis (300–900).

**Cost note**: `next/font` preloads the font on every route that shares the layout, i.e. signed-in pages too. Two woff2 files (~10 KB Hebrew + ~35 KB Latin, sizes measured from the mockup's embedded subsets). Accepted; alternatively `preload: false` can be set if the owner prefers zero cost on app pages (the guest header would then swap fonts after load).

**Alternatives considered**: Load in `(marketing)/layout.tsx` only — rejected, the guest header on `/login` and `/signup` would render in the fallback. Self-host the mockup's woff2 files from `.impeccable/` — rejected, `next/font` does the same with less code.

## R3. Rendering model and the client/server boundary

**Decision**: Every new homepage and legal-page component is a **Server Component** using `getTranslations` (next-intl server API). Client Components are limited to:
1. `FooterAccountLinks` — swaps the footer's sign-in / open-an-account pair for a dashboard link once `useCurrentUser` resolves (R6).
2. `ScrollEntrance` — a script-only component (renders `null`) that arms and drives the scroll entrance (R7).
3. The header (`AppHeader`, already a Client Component in the root locale layout) and its new `GuestHeader` child, plus `MobileNavDrawer`.

The FAQ uses native `<details>/<summary>` (no client JS), first item `open`.

**Rationale**: Constitution VII: `(marketing)` pages MUST be Server Components and must not depend on client-only state; FR-036 requires all content readable without scripts. Native disclosure satisfies FR-006/US1-6 ("works without scripts", mouse/touch/keyboard) with zero JS.

**Alternatives considered**: An accordion component with state — rejected (needs JS, more code). Making the whole page a client component — forbidden by the constitution.

## R4. Guest header restyle inside the shared `AppHeader`

**Decision**:
- Extract the guest branch of `apps/web/src/components/AppHeader/AppHeader.tsx` into a new one-component file `apps/web/src/components/AppHeader/GuestHeader.tsx`, styled with `pc` tokens and `font-pc` per the full-page reference (78px tall, wordmark in teal, links Home / Features / Security & privacy / FAQ, language switch, "sign in" text link, crimson "open an account" button). `AppHeader` renders `<GuestHeader onOpenMenu />` when the visitor is a guest (the guest menu button lives in `GuestHeader`, shown below `lg`) and keeps its current signed-in children and class string otherwise; the shared outer `<header>` switches its class string on `isGuestView`. `LanguageSwitcher` gains a `tone` prop (`default` unchanged, `marketing`, `onPlum`) so no Heartwood styling remains on the marketing page (FR-014).
- `MobileNavDrawer`: its guest branch gets the new links (Home, Features, Security & privacy, FAQ, sign in, open an account) and marketing styling; its authenticated branch is unchanged. The drawer's head uses the new `Wordmark` for guests and keeps `Logo` for signed-in users.
- **Loading state**: today `AppHeader` treats "loading" as "guest". On the homepage and other public routes that stays (the server render is the guest header, which is what search engines and no-JS visitors see, FR-036). On the protected app routes (`APP_ROUTE_SEGMENTS` in `apps/web/src/lib/routes.ts`; middleware already guarantees a `refresh_token` cookie there), the loading state renders the existing Heartwood signed-in header (brand, app nav, language switch) without the user-specific pieces (search, bell, user menu) instead of the new guest header, so signed-in screens never flash the marketing look (SC-009). Today that loading frame shows the Heartwood guest links "Features / About"; showing the app nav instead was accepted by the owner on 2026-12-02. The pure route test `isAppRoute(pathname)` goes to `packages/utils` (R10).
- **No layout jump (US5-2)**: see R5 and R6.

**Rationale**: FR-017/SC-009 require the signed-in header to stay exactly as it is. Splitting the guest branch into its own file honours "one component per file" and keeps the signed-in class string and children unchanged; only the outer `<header>` class string becomes conditional (guest view: 78px white bar; signed-in: today's string verbatim). Without the loading-state rule, every signed-in page load would briefly show the new plum/crimson header (today it briefly shows the Heartwood guest nav), which would visibly change signed-in screens.

**Alternatives considered**: A second header component chosen by the marketing layout — rejected, the header lives in the root locale layout above every route group and the owner decided it stays one shared header. Read the `is_logged_in` cookie on the server to pick the header — rejected: the header is one client component in the root layout used by every route, the indicator cookie is not proof of a valid session (the access token lives in memory), and it would tie the shared layout's HTML to a request cookie and rule out ever making the marketing pages static (see R17).

## R5. Header height and the signed-in swap on the homepage

**Decision**: The guest header is 78px tall (reference). The signed-in header keeps `--header-height` (4rem = 64px). On the homepage a signed-in visitor first receives the server-rendered guest header and then the app header (existing behaviour, FR-019). To keep the page itself from shifting (US5-2), no content above the footer depends on sign-in state (R6); **but** the header is sticky and in normal flow, so when the 78px guest header is replaced by the 64px app header the whole page moves up 14px once. (Correction after plan review: today both states share one 64px header, so this movement is new.) It also makes `/login` and `/signup` 14px taller than the window, because their bodies use `min-h-[calc(100dvh-var(--header-height)-1px)]` with the 64px token (plan review round 2). **Owner decision 2026-12-02**: keep 78px; the auth pages are left as they are until a later feature. The options that were considered: (a) accept and amend US5-2, or (b) keep both states at the same height — either the guest bar at 64px (departs from the 78px reference) or a fixed 78px outer header for both (changes signed-in screens, SC-009).

**Rationale**: The only page content that depends on sign-in state is the footer's account links (R6); the header-height difference is the remaining source of movement and needs an owner decision.

**Alternatives considered**: Make both headers 64px — rejected, departs from the approved reference. Reserve 78px for the app header — rejected, changes signed-in screens (SC-009).

## R6. Account actions and the signed-in state on the page

**Facts** (approved reference, 2026-12-02): the hero has no account button — its only action is the outline button "לכל היכולות" (all capabilities) → `#features`. The account actions are in the header ("כניסה" sign in, crimson "פתחו חשבון" open an account) and repeated in the footer's link row.

**Decision**:
- Delete the auth-aware `HeroCta`; the hero's "all capabilities" button is a plain server-rendered link to `#features`.
- Header (guest): "sign in" → `/login`, "open an account" → `/signup` (FR-018). Signed-in visitors get the unchanged app header, whose nav already offers the dashboard (FR-019).
- Footer: the "sign in" / "open an account" pair is a small client component `FooterAccountLinks` whose server render (and loading state) is the guest pair and which, once `useCurrentUser` resolves to a user, renders one "go to your dashboard" link → `/dashboard` in the same row (FR-019). It sits at the bottom of the page, so the swap cannot move content above it (US5-2).

**Rationale**: FR-018/019, FR-036 (no-JS visitors get real links), Principle VII (the page stays a Server Component; only the tiny auth-dependent island is a client component).

**Alternatives considered**: Leave the footer's account links for signed-in users (middleware already redirects `/login` and `/signup` to `/dashboard` when a refresh token exists) — rejected, FR-019 asks for the dashboard link *in place of* the account actions.

## R7. Scroll entrance (FR-035, FR-036)

**Decision**: CSS-driven entrance armed by a tiny client script, matching the approved round-4 option "5 · Bands slide, Calm":
- Markup: each section below the hero carries `data-entrance="start|end"` (side it slides in from, logical); stagger containers carry `data-entrance-stagger`. Defaults (no class on `<html>`) render everything visible — server HTML is complete and readable (FR-036).
- CSS (in `design-system/plum-crimson.css`), all inside `@media (prefers-reduced-motion: no-preference)`:
  - `html.pc-sr [data-entrance]:not(.pc-in)` → `opacity:0; transform: translateX(±56px)` (sign from `data-entrance` and `[dir]`; RTL "start" = right).
  - `html.pc-sr [data-entrance-stagger] > *:not(.pc-in)` hidden with `translateY(16px)`; `.pc-in` children animate; delays by `:nth-child(1…6)` = 220ms + 80ms·(n−1).
  - Transitions declared on the `.pc-in` state only (nothing animates out): band 810ms, cards 650ms, easing `cubic-bezier(.22,.61,.36,1)`; only `opacity` and `transform`.
- `ScrollEntrance.tsx` (client, renders `null`, mounted once in the homepage): if `matchMedia('(prefers-reduced-motion: reduce)')` matches, or `IntersectionObserver` is missing, it does nothing. Otherwise it first marks every `[data-entrance]` that is entirely above the viewport (`rect.bottom <= 0`: anchor jump, reload mid-page) as entered without animation, then adds `pc-sr` to `<html>`, then observes the rest with `rootMargin: '0px 0px -12% 0px'` — a band already in the window on load (e.g. the patient-record band at 1440×900) slides in on load, as in the approved round-4 mockup; on intersect it adds `pc-in` to the band and its stagger children and unobserves (once per page view). A passive scroll listener enters every remaining band once `isAtPageEnd(...)` is true (the mockup's end-of-page safety net). Cleanup removes the class, the listener and the observer on unmount. Confirmed by the owner on 2026-12-02: in-view bands slide in on load and on reload, as in the mockup.
- Smooth anchor scrolling is scoped to marketing pages: `html:has(.pc-page) { scroll-behavior: smooth }` inside the no-preference media query; the `(marketing)` layout wrapper carries `pc-page`.
- The page is clipped sideways: the `(marketing)` layout wraps content in a `div` with `overflow-x-clip` (Tailwind 3.4 `overflow-x: clip`, no scroll container, sticky header unaffected), so the 56px slide never widens the page (FR-030, FR-035).
- Hero and footer have no `data-entrance`. The hero gets `relative z-10` so its overhanging calendar stays above the entering patient-record band (transforms create stacking contexts).

**Rationale**: Content is visible by default, the hidden state exists only after the script arms, so FR-036 holds and crawlers see everything. Reduced motion is enforced twice (media query + script guard). Elements already in or above the viewport at arm time are shown without animation (anchor links, reload mid-page). No per-element inline `style` is needed (constitution forbids inline styles) — staggering uses `:nth-child` rules.

**Alternatives considered**: Reuse `FadeInOnScroll` — rejected: it renders content hidden on the server (`opacity-0` until hydration; violates FR-036 for no-JS), uses an inline `transitionDelay` style, and only fades up 8px (not the approved band slide). It becomes unused after this feature and is removed with its spec (see R12). An animation library (Framer Motion) — rejected, new dependency, client components everywhere.

## R8. Product-screen images (FR-007a)

**Decision**:
- Export five images from the approved mockups with Playwright (pinned 1.49.1, its own Chromium), at device scale factor 2, clipped screenshots with transparent background:
  1. `hero-calendar-week.png` — full five-day week + its two floating cards (from `round3/homepage-approved.html`, hero `.art`);
  2. `hero-calendar-phone.png` — three-day crop + WhatsApp reminder card (from `round3/phone-hero-options.html`, option A);
  3. `patient-record.png`; 4. `whatsapp-conversation.png` (from `homepage-approved.html`).
- The export script lives with the mockups (`apps/web/.impeccable/mocks/export/export_screens.mjs`, untracked like the rest of the design folder) with its own `package.json` pinning `playwright@1.49.1` (installed locally in that untracked folder, its own Chromium downloaded by `playwright install chromium`) — design tooling, not product code. Before capture it injects CSS hiding the mockup tooling (`.pal`, switcher) and the decorative shapes and making section grounds transparent; it captures a `clip` rectangle computed from the union of the art's children (absolutely positioned with negative offsets, so an element screenshot of `.art` would crop the floating cards). Outputs go to `apps/web/src/features/marketing/assets/` (static imports; nothing unoptimised is served from `public/`).
- Rendered with `next/image` (static import → intrinsic width/height, no layout shift, AVIF/WebP and responsive `srcset` generated by Next). The hero uses `getImageProps` + `<picture>` with a `(max-width: 639px)` `<source>` for the phone crop (art direction). Alt text comes from messages per locale (FR-034).
- Hero image `priority` (LCP element, SC-007); the others lazy.

**Rationale**: Owner decision (Clarifications: images, Hebrew only, blur accepted). Static import gives dimensions for CLS-free layout. `getImageProps` is the Next 14.1+ supported way to do art direction with the optimiser.

**Alternatives considered**: Rebuild the screens in React/Tailwind — rejected by the owner (images). SVG export — the screens are HTML; screenshotting is simpler and faithful. Cypress screenshots — 1x DPR and no transparent background.

## R9. Copy, wordmark and metadata (FR-022, FR-024–FR-026, SC-008)

**Decision**:
- Replace the whole `marketing` namespace in `apps/web/messages/he.json` and `en.json` with the new structure (see data-model.md → Messages). The old keys — including `hero.proof.rating`, `hero.proof.cities`, `hero.cta` "התחל בחינם / Get started free", the six-card `features` grid, the seal — are deleted, not left unused (FR-022).
- Wordmark: one key per locale, `marketing.wordmark` = "קליניקה" in both files (spec Assumption: no English placeholder invented). Everything on the homepage, the legal pages, the guest header, the guest drawer and the metadata reads it via ICU argument `{brand}` or directly. `dashboard.brand` (signed-in header) is untouched.
- Metadata: `generateMetadata` in `(marketing)/page.tsx` (and each legal page) reads `marketing.meta.*` with `getTranslations({ locale, namespace })`, sets `title: { absolute: … }` (the root layout's `'%s · Clinic Manager'` template would otherwise append the English working name), `description`, `openGraph.title/description/locale` (`he_IL`/`en_US`), and `alternates.languages` for `he`/`en`.
- Hebrew copy is copied verbatim from `round3/homepage-approved.html` (FR-029). English is a translation produced during implementation and listed for the owner's approval at the Phase D gate. LTR fragments (times, phone numbers, point codes like LI4) are wrapped in `<bdi dir="ltr">` via next-intl rich text tags (`<ltr>…</ltr>`), FR-028.

**Rationale**: One place per language for the name (SC-008). `absolute` title avoids the hard-coded English suffix that would break FR-024/FR-026 in Hebrew.

**Alternatives considered**: A TS constant for the wordmark — rejected, it must be translatable per language (FR-025 "one place per language").

## R10. Pure logic extracted to `packages/utils` (Principle II)

**Decision**: New module `packages/utils/src/marketing/` exporting:
- `isAppRoute(pathname: string, segments: readonly string[]): boolean` — used by `AppHeader` for the loading-state rule (R4). The segments constant stays in `apps/web/src/lib/routes.ts` and is passed in.
- `hasLegalPage(available: Readonly<Record<string, readonly string[]>>, locale: string, page: 'privacy' | 'terms'): boolean` — decides whether a legal page/footer link is published for a locale (R11).
- `isAtPageEnd(scrollY, viewportHeight, scrollHeight, tolerancePx): boolean` — the end-of-page safety net used by `ScrollEntrance` (R7).
The module is exposed as the subpath `@clinic/utils/marketing` (`packages/utils/package.json` `exports`); client components MUST import it by subpath, because the root barrel re-exports `storage`, which imports `node:crypto` (CLAUDE.md §7).
Each gets Jest unit tests with edge cases (locale prefix stripped by caller, trailing slash, nested paths, unknown locale, empty list).

**Rationale**: Constitution II: non-trivial branching does not go inline in components; V: utils need Jest tests. Everything else in this feature is markup and CSS.

**Alternatives considered**: Inline the checks in components — forbidden by Principle II.

## R11. Legal pages gated on owner text (FR-010a, FR-010b)

**Decision**: Routes `apps/web/src/app/[locale]/(marketing)/privacy/page.tsx` and `.../terms/page.tsx` (Server Components, guest header from the root layout, plum footer from the marketing layout). Their text lives in message namespaces `legal.privacy` / `legal.terms` (title, updated date, ordered sections of heading + paragraphs) per locale. Availability is declared in one constant `LEGAL_PAGES_AVAILABLE` (`apps/web/src/features/marketing/legal.ts`), e.g. `{ he: [], en: [] }` until text arrives. When a page is not available for the locale the route calls `notFound()` and the footer and security section omit the link (`hasLegalPage`). The feature is not complete (Phase D gate) until the owner's text is in place and the constant lists both pages for each language that has text.

**Rationale**: FR-010b forbids publishing the pages or links without owner-approved text but the rest of the feature can be built and reviewed now. A single constant makes the "publish" step one reviewed edit.

**Alternatives considered**: Placeholder text pages — forbidden (FR-010b, FR-009 no "coming soon"). MDX — adds a dependency and build config for two pages.

## R12. Existing tests and code the redesign removes

**Facts** (grep of `apps/web/cypress/e2e` on 2026-12-02): specs referencing the homepage or the guest header: `marketing-homepage.cy.ts`, `home-hero.cy.ts`, `feature-grid-bento.cy.ts`, `fade-in-on-scroll.cy.ts`, `global-header.cy.ts`, `site-header-v2.cy.ts`, `smoke.cy.ts`, `language-switch.cy.ts`, `locale-persistence.cy.ts`, `rtl-layout.cy.ts`, `routing-flattening.cy.ts` (plus dashboard specs that only use the signed-in header, which does not change).

**Decision**:
- Retire (delete) specs whose subject is removed: `home-hero.cy.ts`, `feature-grid-bento.cy.ts`, `fade-in-on-scroll.cy.ts`, `marketing-homepage.cy.ts` (replaced by a new `homepage-redesign.cy.ts`).
- Update the guest-header assertions in `global-header.cy.ts`, `site-header-v2.cy.ts`, `smoke.cy.ts`, `language-switch.cy.ts`, `locale-persistence.cy.ts`, `rtl-layout.cy.ts`, `routing-flattening.cy.ts` only where they reference removed selectors/text.
- Remove now-unused code: `FeatureGrid`, `FeatureCard`, `HeroComposition`, `HeroCta`, `FadeInOnScroll`, and the old `SiteFooter` (replaced). `content.ts` is rewritten, not deleted.
- **Owner rule**: no test is written or run without asking first. Every test task in tasks.md is marked `[ASK]` and the coordinator asks the owner before delegating it; only the minimum needed runs.

**Rationale**: Constitution V requires Cypress coverage of the new user flows and Jest for the new utils; the owner's standing rule governs when.

## R13. Accessibility and contrast (FR-033, FR-034)

**Decision / facts** (WCAG relative-luminance computed 2026-12-02):
| Pair | Ratio | Use |
|---|---|---|
| teal `#0C7C88` on white | 4.94 | links on white, wordmark |
| teal `#0C7C88` on ice `#E4F1F5` | **4.28 — fails AA for body text** | → use teal-ink `#0A6470` (5.93) for links/text on ice |
| white on crimson `#C22450` | 5.73 | primary CTA |
| white on crimson-hover `#9E1A3F` | 7.86 | CTA hover |
| body `#3B3640` on ice | 10.18 | text on bands |
| quiet `#6A6470` on white / ice | 5.72 / 4.96 | notes, demo notice |
| footer `#E9E2EC` / `#CFC4D4` on plum | 10.9 / 8.23 | footer text |
Decorative shapes are inline SVG with `aria-hidden="true"` and `focusable="false"`. One `h1` (hero); sections use `h2`, cards `h3`. Focus ring: 2px teal outline, 3px offset (reference). Sections have `scroll-margin-top` equal to the header height so anchors don't hide headings under the sticky header.

## R14. Responsive layout (FR-030–FR-032)

**Decision**: Breakpoints: phone `< 640px`, tablet `640–1023px`, desktop `≥ 1024px` (Tailwind `sm`/`lg`). Content max width 1240px (reference `.wrap`) with 16px/24px side padding; bands full-bleed (FR-031). Below `lg` every band stacks text-first (FR-030a); treatment cards 2 per row on phones, 4 on desktop; capability cards 1 / 2 / 3 per row; security points 1 / 2 / 4. Guest nav folds into the drawer below `lg` (the reference's link row does not fit at tablet width in English); wordmark and "open an account" stay in the bar (FR-030c). The calendar overhang (`-mb-11`, 44px) is applied at every width, and the next section's top padding is increased by the same amount so it never covers text (FR-030b). The mockup's fixed `zoom` scaling is not used.

## R15. Performance budget (SC-007)

**Decision**: Baseline Lighthouse (mobile) of the current homepage is recorded before implementation (task in Phase 1) and the new page is measured against it at the end. Levers: server-rendered HTML, one `priority` hero image, lazy below-the-fold images, two woff2 files via `next/font`, one small client script for the entrance, no new dependencies.

## R16. Honesty re-check of the approved Hebrew copy (FR-008c, SC-010)

Two approved lines are worth the owner's second look before release; they are **not** changed by the plan (FR-029: the owner may correct lines at final review):
- Security, "כניסה מוגנת": "הסיסמה נשמרת **מוצפנת**" (the password is stored encrypted). The code stores a bcrypt **hash**, which is one-way, not encryption. A literal reading is inaccurate; a suggested correction is "הסיסמה נשמרת בצורה מגובבת שאי אפשר לשחזר" or simply "הסיסמה לא נשמרת כפי שהיא". The English translation will say "stored hashed" unless the owner decides otherwise.
- FAQ, "מי רואה את המידע של המטופלים שלי?": "רק אתם" (only you). True for other clinics and the public; the service operator's infrastructure (database, hosting) can technically access the data. Acceptable as everyday wording only if the owner is comfortable with it.
Owner decision 2026-12-02: the password line is corrected (spec Clarifications). The "רק אתם" line is softened to "רק אתם. קליניקות אחרות לא יכולות לראות את המידע שלכם" (owner, 2026-12-02).

## R17. Static vs. server rendering (plan review C2)

**Facts**: `setRequestLocale` is not called anywhere in `apps/web/src`, and `[locale]/layout.tsx` calls `getMessages()` without a locale, which in next-intl 4.12 reads request headers; every route, including `/`, is rendered dynamically today (the last build's `prerender-manifest.json` lists no routes).

**Decision**: This feature requires **server-rendered** HTML (FR-036: content readable and visible to crawlers without scripts), not static generation. The page is a Server Component; T062 checks that `next start` returns complete HTML for `/`. Making the marketing routes static (adding `setRequestLocale` in the shared locale layout and the marketing pages) touches every app route and is offered to the owner as an optional follow-up, not done here.

**Rationale**: FR-036 and SC-007 are met by SSR; changing the shared layout's rendering mode is outside this feature's scope (FR-037 spirit: no change to app screens).
