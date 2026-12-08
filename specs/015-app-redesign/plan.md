# Implementation Plan: App Redesign Foundation — Plum & Crimson Header, Auth Pages and Shared Look

**Branch**: `015-app-redesign` | **Date**: 2026-12-06 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/015-app-redesign/spec.md` (approved by the owner 2026-12-06) and the approved mockup `apps/web/.impeccable/mocks/round5/app-mockups.html` (approved 2026-12-06). The mockup round (User Story 1, FR-001 to FR-004, SC-001) is complete; this plan covers the build.

## Summary

015 moves the parts of the product that every page shares, and the pages between the homepage and the app, from the deprecated Heartwood look to Plum & Crimson: one 78px header for guests and signed-in users with six navigation items, the phone drawer, the four auth pages, the not-found and error screens, toasts, and two new "coming soon" pages (Reminders, Receipts). It extends the Plum & Crimson tokens with the colours a working app needs, defines the treatment-tint rule, and builds the shared building blocks these screens use in `apps/web/src/components/ui/`. It is interface work only: no API or database change, and no behaviour change apart from the two navigation items and their pages and the changes FR-006 lists (owner, 2026-12-07): a signed-in user who opens the homepage is sent to the dashboard (FR-044), the not-found link goes to the home page, the links between the auth pages keep the language, the signed-in drawer gains the email and sign-out, and auth errors are tooltips (FR-026). The calendar, patients, dashboard and treatment-types pages keep the Heartwood look and only fit under the taller header, through one height variable.

## Technical Context

**Language/Version**: TypeScript 6.0 (strict), React 19.3, Next.js 16.5 (App Router, `src/proxy.ts`, `typedRoutes: true`), Node 20+. `CLAUDE.md` §2 still names Next.js 14 and React 18; the versions here are the ones in `apps/web/package.json`. `apps/web/AGENTS.md` requires reading the bundled docs in `apps/web/node_modules/next/dist/docs/` before writing Next.js code.

**Primary Dependencies**: next-intl 4.16 (`localePrefix: 'as-needed'`, `Link` / `useRouter` / `usePathname` from `@/i18n/routing`), Tailwind CSS 3.4 (Preflight disabled), `next/font/google`, `@tanstack/react-query` through the existing `useCurrentUser`, react-hook-form + Zod on the auth pages (unchanged), `nextjs-toploader` 3.9, `clsx`. **No new dependency.** One internal package is removed (`@clinic/ui`).

**Storage**: N/A. Content in `apps/web/messages/{he,en}.json`.

**Testing**: Jest in `packages/utils` (the tint function); Cypress 16.5 E2E in `apps/web/cypress/e2e` (default viewport 1000×660, none configured). The owner approved the two Jest tasks (T008, T043d) and the Cypress window-size change (T045b) on 2026-12-07. Per the owner's standing rule every other test task is marked `[ASK]`: the coordinator asks the owner before it is written or run, and only the minimum is run. No test is written or run in planning.

**Target Platform**: current evergreen browsers; phones from 360px to desktops of 1920px and wider; `apps/web` on Vercel.

**Project Type**: web application in a pnpm + Turborepo monorepo. 015 touches `apps/web`, `packages/utils` (one function), `packages/config` (one ESLint entry) and deletes `packages/ui`.

**Performance Goals**: no 015 screen slower than before (SC-007): no new dependency, one typeface fewer, no backdrop blur in the header, the two new pages are static text with no request.

**Constraints**: where the approved mockup and a spec requirement disagree, the spec wins and the difference goes to the owner ("Decisions for the owner"); header 78px everywhere (FR-019); behaviour unchanged apart from the changes FR-006 lists; existing test hooks kept (FR-041); existing wording kept (FR-035); a screen is fully one design system (FR-008); WCAG 2.1 AA (FR-037); no sideways scrolling from 360px (FR-036); no inline styles, no new CSS Modules, no literal colours in components, one component per file, no `any`, no casts; client components import `@clinic/utils` by subpath only; git is the owner's (no commit, branch, push or PR by any agent); `pnpm db:seed` is never run; the owner's dev servers on ports 3000 and 4000 are never stopped.

**Scale/Scope**: 1 header and drawer rebuilt, 4 auth pages, 5 system-screen files, 2 new routes, 1 middleware rule, 11 new building-block components with four small data files (15 files), 9 existing shared components restyled, about 30 new token variables, about 20 message keys per language, 1 pure function, 1 package and 2 files deleted.

## Constitution Check

_GATE: passed before Phase 0 research; re-checked after Phase 1 design (below)._

| Principle | Status | How this plan complies |
|---|---|---|
| I. Direct, complete code | PASS | Tasks name exact files; the implementer delivers complete files, no placeholders. |
| II. Separation of concerns (NON-NEGOTIABLE) | PASS with one recorded deviation | New logic: the tint maths → `packages/utils/src/treatment-type/treatmentTint.ts`; the header rule (`isGuestOnlyPath`, `pickHeaderSet`) → `packages/utils/src/marketing/`, each with a Jest test task (T008, T043d). `buttonClasses.ts` branches on variant and size and stays in `apps/web` (Complexity Tracking). The reset-password form schema moves out of the page into `features/auth/lib/resetPasswordForm.ts`, not into the new component file (T051). The avatar initial already comes from `@clinic/utils`; the current-page test for a link calls the existing `isAppRoute` from `@clinic/utils/marketing`. `buttonClasses.ts`, `iconPaths.ts`, `bandShapes.ts` and `appNavItems.ts` are presentation data (class names, SVG paths, the list of links), not logic. No date or money logic is added. |
| III. SOLID & simplicity | PASS | One header frame with two item sets; one drawer; blocks only for what 015 screens use (R7); no generic menu, no variant framework, no `class-variance-authority`. `useSignOut` exists because two places sign out. |
| IV. Type safety (NON-NEGOTIABLE) | PASS | No `any`, no new casts. Icon names and the "coming soon" feature key are unions derived from constant maps. The existing `useLocale() as Locale` in `AppHeader` is replaced by a `LocaleSchema` parse (T043). Message keys are still not type-checked (as in 014): a key-parity check of the two message files is a task. |
| V. Test-backed delivery (NON-NEGOTIABLE) | PASS, gated by the owner | Jest sweep for `treatmentTint`; one new Cypress spec for the header at two widths, the drawer, the "coming soon" pages and their redirect, the homepage redirect, the system screens and the auth pages' look-independent selectors (toasts have no screen in 015, D12); existing specs that assert the old look are listed (R16) and updated. All of it is `[ASK]`. |
| VI. Multi-tenant isolation | N/A | No backend change. The two new pages fetch nothing. |
| VII. Component & styling discipline | PASS with one recorded deviation | The spec names the screens moved (groups A to F); each moves whole (FR-008). Tailwind + `pc` tokens only; Heartwood is not extended (the one line changed in `tokens.css` re-points an existing variable); the last two CSS Modules in the repository are deleted. Dashboard-area routes: thin server `page.tsx` + `*PageClient`. One component per file (this splits `reset-password/page.tsx`). Deviation: `global-error.tsx` keeps inline styles and literal colours (Complexity Tracking). `NavigationProgress` passes `var(--pc-teal)`, a token. |
| Build gate | PASS | `pnpm turbo run typecheck`, the agreed tests, then `pnpm turbo run build` are the last tasks. |

**Post-design re-check (after research.md, data-model.md, contracts/)**: unchanged. The design added no API, no dependency and no CSS Module. Four rows in Complexity Tracking: the last-resort error screen, the location of the Cypress spec, `buttonClasses.ts`, and tests written after the code.

## Project Structure

### Documentation (this feature)

```text
specs/015-app-redesign/
├── spec.md              # approved spec
├── plan.md              # this file
├── research.md          # decisions R0–R19
├── data-model.md        # tokens, tint rule, building blocks, messages, routes, deletions
├── quickstart.md        # how to see and check
├── contracts/
│   └── ui-contract.md   # routes, header behaviour, landmarks, test hooks, behaviour
├── checklists/requirements.md
└── tasks.md             # /speckit-tasks output
```

### Source Code (repository root)

```text
apps/web/
├── messages/{he,en}.json                # + dashboard.nav.reminders/receipts, comingSoon.*, system.*, toast.dismiss
│                                        # − dashboard.brand, header.cta.openDashboard, header.searchPlaceholder
├── tailwind.config.ts                   # + pc colours, shadow-pc-pop/chip, rounded-pc-*, ease-pc, pc-* animations
│                                        # − cm-drawer-in, cm-spin, cm-pulse-dot, cm-spin-slow
├── next.config.mjs                      # − @clinic/ui in transpilePackages
├── package.json                         # − @clinic/ui
└── src/
    ├── lib/routes.ts                    # APP_ROUTE_SEGMENTS + 'reminders', 'receipts' (isGuestOnlyPath and pickHeaderSet live in packages/utils/src/marketing, D8)
    ├── middleware-auth.ts               # + one rule: session cookie on the homepage → dashboard, language kept (FR-044)
    ├── styles/
    │   ├── tokens.css                   # --header-height: var(--pc-header-h); − variables only Button.module.css read
    │   └── design-system/plum-crimson.css   # + tokens (data-model §1), .pc-ui scope, autofill rule
    ├── app/
    │   ├── fonts.ts                     # NEW: next/font definitions (Newsreader dropped)
    │   ├── layout.tsx                   # − the literal "Clinic Manager" title and template (D19)
    │   ├── not-found.tsx                # restyled, default-language text from messages
    │   ├── global-error.tsx             # restyled (inline styles, both languages)
    │   └── [locale]/
    │       ├── layout.tsx               # fonts from fonts.ts; tab title from marketing.wordmark (D19); no cookie read
    │       ├── not-found.tsx            # restyled, translated; one link, to the home page (D2)
    │       ├── error.tsx                # restyled, translated
    │       ├── (auth)/{login,signup,forgot-password}/page.tsx   # markup → AuthShell + blocks; language-aware links (D10)
    │       ├── (auth)/reset-password/page.tsx                   # Suspense wrapper only
    │       └── (app)/
    │           ├── error.tsx            # restyled, translated
    │           ├── dashboard/loading.tsx    # one class: min-h-[var(--page-height)]
    │           ├── reminders/page.tsx   # NEW thin server shell
    │           ├── receipts/page.tsx    # NEW thin server shell
    ├── components/
    │   ├── AppHeader/
    │   │   ├── AppHeader.tsx            # the one frame: picks the set by route and session (D8), owns the drawer state
    │   │   ├── GuestHeader.tsx          # 014 look; uses HeaderBrand + HeaderMenuButton
    │   │   ├── AppHeaderItems.tsx       # NEW signed-in set
    │   │   ├── AppNavLink.tsx           # NEW one navigation link
    │   │   ├── appNavItems.ts           # NEW the six items (segment, href, message key, icon)
    │   │   ├── HeaderBrand.tsx          # NEW wordmark link
    │   │   ├── HeaderMenuButton.tsx     # NEW menu button
    │   │   ├── MobileNavDrawer.tsx      # one Plum & Crimson dialog, one design, variant 'guest' | 'app' (D18)
    │   │   ├── DrawerGuestContent.tsx   # NEW (014 content moved out unchanged)
    │   │   └── DrawerAppContent.tsx     # NEW
    │   ├── ui/
    │   │   ├── Button/{Button.tsx,buttonClasses.ts}     # NEW
    │   │   ├── ButtonLink/ButtonLink.tsx                # NEW
    │   │   ├── TextLink/textLinkClasses.ts              # NEW (class string for text links)
    │   │   ├── TextField/TextField.tsx                  # NEW
    │   │   ├── Card/Card.tsx                            # NEW
    │   │   ├── InlineMessage/InlineMessage.tsx          # NEW
    │   │   ├── ErrorTooltip/ErrorTooltip.tsx            # NEW (auth form errors, D15)
    │   │   ├── Spinner/Spinner.tsx                      # NEW
    │   │   ├── Icon/{Icon.tsx,iconPaths.ts}             # NEW
    │   │   ├── PastelBand/{PastelBand.tsx,bandShapes.ts}   # NEW
    │   │   ├── CenteredMessage/CenteredMessage.tsx      # NEW
    │   │   └── ComingSoon/ComingSoon.tsx                # NEW
    │   ├── GlobalPatientSearch/, GlobalPatientSearchResults/, UserMenu/, Avatar/,
    │   │   LanguageSwitcher/, NavigationProgress/, RouteLoadingSpinner/, Toast/   # restyled in place
    │   ├── Toast/Toast.module.css       # DELETED
    │   └── Logo/Logo.tsx                # DELETED
    └── features/
        ├── auth/api/useSignOut.ts                       # NEW (shared by UserMenu and the drawer)
        ├── auth/components/AuthShell.tsx                # NEW
        ├── auth/components/ResetPasswordContent.tsx        # NEW (moved out of the page)
        ├── auth/lib/resetPasswordForm.ts                   # NEW (the form schema, moved out of the page unchanged)
        ├── coming-soon/ComingSoonPageClient.tsx         # NEW
        └── dashboard/DashboardPageClient.tsx            # one class: min-h-[var(--page-height)]

apps/web/cypress/e2e/
├── app-redesign-foundation.cy.ts        # NEW [ASK]
└── design-tokens.cy.ts, not-found.cy.ts, global-header.cy.ts,
    homepage-redesign.cy.ts, site-header-v2.cy.ts   # UPDATED [ASK] (research R16)

apps/web/cypress.config.ts               # test window 1280×800 [ASK] (D13)

packages/utils/src/treatment-type/
├── treatmentTint.ts (+ treatmentTint.test.ts [ASK])     # NEW
└── index.ts                                             # + export

packages/config/eslint.base.cjs          # − the 'ui' element and its two disallow entries
packages/ui/                             # DELETED (whole package), then pnpm install
```

**Structure Decision**: the existing monorepo layout. Shared building blocks live in `apps/web/src/components/ui/` (R7); the header stays in `components/AppHeader/`; auth-only pieces in `features/auth/components/`; the "coming soon" page client in `features/coming-soon/`; tokens in `styles/design-system/plum-crimson.css`; the one pure function in `packages/utils`.

## Key Design Decisions (details in research.md)

1. **One header, two item sets** (R1): `AppHeader` renders one 78px frame and inside it either `GuestHeader` (014, unchanged look) or the new `AppHeaderItems`. The wordmark link and the menu button are shared components. This is the "same header with different items" option of FR-018. The header never shows one set and then the other (D8): guest-only pages (`isGuestOnlyPath`: the homepage and the auth pages) draw the guest set at once in the server HTML; every other page shows only the wordmark until the session query first settles, then the proper set. The layout reads no cookie and `AppHeader` takes no sign-in prop.
2. **Signed-in set** (R2): full width with the wordmark and the end controls close to the window's edges (D6); six underline links, visible from 1280px with tighter gaps below 1440px; below that the links fold into the drawer; search, bell and language switch stay visible down to 901px as today; no item is ever clipped or shortened with an ellipsis. Accepted exception to SC-003: between 901 and 1279px the links are in the drawer.
3. **One drawer** (R3): one component and one design for both sets (D18), native `<dialog>`; the signed-in content is six icon links, the language switch, the email and sign-out; it opens from the end side, as the shipped guest drawer does.
4. **One height source** (R4): `--pc-header-h` (78px). `--header-height` becomes an alias, so the calendar needs no edit; three hard-coded `71px` heights become `var(--page-height)`.
5. **Tokens** (R5, data-model §1): neutrals, meaning colours, appointment-status colours, tints 5–8, pop and chip shadows, `pc` radii and animations. Teal is the action colour; crimson only on the auth primary button and the guest call to action.
6. **Treatment-tint rule** (R6, data-model §2): fixed pairs for the eight swatches; any other colour mixed 16% into white for the ground and 38% into near-black plum for the text (≥ 5.0:1 for every colour); one pure function.
7. **Building blocks** (R7, data-model §3): eleven new components and the text-link classes in `components/ui/`, nine existing components restyled in place; nothing that no 015 screen uses. Control edges are exactly as the mockup draws them (D5): no edge on the search field and the language switch track, 1px inset `pc-line` on the secondary button, `pc-field` on text fields and the Google button; resting edges are not held to 3:1 (FR-037).
8. **`.pc-ui` scope** (R8): Rubik, body colour and the teal focus ring apply inside 015 screens only; Heartwood pages keep their global typeface and ring.
9. **Auth pages** (R9): same logic, ids and messages; markup swapped for `AuthShell`, `Card`, `TextField`, `Button`, `ErrorTooltip` and the text-link classes; the links are the language-aware `Link` from `@/i18n/routing` (D10); field and form errors are `ErrorTooltip`s, always above what they refer to, that never change the card's height (D15); `InlineMessage` is only for messages that are part of a page's state (the reset page's invalid-link state); `reset-password` split into page and form.
10. **Routes** (R10): `/reminders` and `/receipts` as thin server shells over one client component; adding the two segments to `APP_ROUTE_SEGMENTS` gives the sign-in redirect and the 401 handling; their tab titles come from `dashboard.nav.*` (D16).
11. **Wordmark** (R11): the existing `Wordmark` and `marketing.wordmark`; `dashboard.brand` and `Logo.tsx` are deleted; the browser tab title takes the product name from `marketing.wordmark` (D19).
12. **System screens** (R12): translated through a new `system` namespace; the not-found page has one link, to the home page (D2); the error screens have "try again" only (D3) and show the error code alone, without a label (D9); `global-error.tsx` keeps inline styles on purpose.
13. **Toasts** (R13): restyled; no test-only page (D12). Nothing in the product shows a toast yet, so the look is confirmed when a feature first shows one (SC-015).
14. **Deletions** (R15, data-model §6): `Toast.module.css`, `Logo.tsx`, the whole `packages/ui`, Newsreader, three message keys, four unused animations, the `tokens.css` variables only the deleted button read.

## Implementation Phases (tasks.md expands these)

1. **Setup** — read the Next.js 16 docs named by `AGENTS.md`; record the hook inventory and a Lighthouse baseline of `/login` and `/dashboard` before any change.
2. **Foundation** — tokens and Tailwind names; `.pc-ui`; `fonts.ts`; header-height alias and the three `71px` fixes; `treatmentTint`; message keys in both files; the building blocks; `useSignOut`; `APP_ROUTE_SEGMENTS`.
3. **US4 (P2) "coming soon"** — the two routes and their page client. Built first so the header's two new links never point at a missing page; it is four small tasks.
4. **US2 (P1) one header** — frame, shared brand and menu button, signed-in set, drawer, restyle of search, results, menu, avatar, language switch, progress bar and loading spinner; the guest-only path rule, the homepage redirect in the middleware (FR-044) and the tab title from the wordmark; delete `Logo.tsx` and `packages/ui`.
5. **US3 (P1) auth pages** — `AuthShell`, the four pages with error tooltips and language-aware links, the reset form split.
6. **US5 (P2) messages and failures** — toasts (restyle only, no test page); the five system-screen files.
7. **US6 (P1) languages, widths, keyboard, contrast** — English texts, mirroring, the five widths, keyboard walk, contrast audit, reduced motion, 200% zoom; fixes go back into the phase that owns the file.
8. **Clean-up (FR-043)** — unused animations, variables, keys and the typeface; purity search for Heartwood classes in 015 files.
9. **Tests `[ASK]`** — Jest for `treatmentTint`; the new Cypress spec; updates to the affected specs (R16).
10. **Polish and gates** — hook inventory comparison, Lighthouse against the baseline, typecheck, build.

User Story 1 (the mockup round) is complete and has no build tasks.

## Decisions for the owner, risks and follow-ups

### Decisions (answered)

All twenty decisions were answered by the owner on 2026-12-07 and are recorded in spec.md "Clarifications" (session 2026-12-07), with the requirements they change reworded there.

### Owner's decisions (2026-12-07)

| # | Subject | Owner's answer | Where it lands |
|---|---|---|---|
| D1 | Colours that repeat another colour | Keep the approved values; they are told apart by icon, label or dot | FR-011; T003 |
| D2 | Not-found link; homepage for signed-in users | "Back to the home page". A signed-in user who opens the homepage is sent to the dashboard; legal pages stay open to them | FR-031, FR-035, FR-044; T009, T010, T043b, T055, T058 |
| D3 | Second link on the error screens | Not added | T056, T057 |
| D4 | Signed-in drawer content | Six links, language switch, email, sign-out; the "open the dashboard" button and "close" caption are dropped | T040, T044 |
| D5 | Control edges | Exactly as the mockup draws them (confirmed 2026-12-07): no edge on the search field and the language switch; `pc-line` on the secondary button; `pc-field` (`#8a8e98`) on text fields and the Google button | FR-037; T003, T013, T016, T035, T036, T048, T064 |
| D6 | Signed-in header width and fit | Full width, wordmark and end controls close to the window's edges; margins and gaps shrink first, then the drawer; never an ellipsis or a clipped item | FR-018, FR-021, SC-011; T038 |
| D7 | Reminders text | Shortened to "the feature is not available yet" | FR-028; T009, T010, T024 |
| D8 | Header switching sets | Never, on any page. Guest-only pages (homepage, auth pages) draw the guest set at once; every other page shows only the shared items until the sign-in status is known | FR-024; T043, T043a |
| D9 | Label before the error code | None; the code alone | FR-031; T009, T010, T056, T057 |
| D10 | Links between the auth pages | Language-aware | FR-006; T015, T048–T051, T055 |
| D11 | Removing `packages/ui` | With the header work; `pnpm install` at a moment the owner agrees to | T045, T045a |
| D12 | Test-only toast page | Not added; toasts are confirmed when a feature first shows one | SC-015; T053, T054 (removed) |
| D13 | Cypress | Test window 1280×800 and small spec edits; specs run on a separate test stack (CI has one; no local one exists, see T071) | T069–T071 |
| D14 | Focus ring in the header | 3px offset in the header and both drawers; 2px elsewhere | T003 |
| D15 | Auth card with errors | Must always fit 1280×720; errors are tooltips over the form and never change the card's height; spacing tightened as needed | FR-026, SC-012; T016, T016a, T047–T052 |
| D16 | Tab titles of the new pages | The navigation words, in the page's language | T025, T026 |
| D17 | Header fit fallback | Superseded by D6 | T038 |
| D18 | Guest drawer | One component and one design for both drawers; animations revisited later | FR-009; T041 |
| D19 | Browser tab title | Product name taken from the wordmark | FR-020, SC-010; T043c |
| D20 | Speed tolerance | Up to 10% above the baseline on development timings | SC-007; T073 |
| D21 | Focus ring on full-height header links (2026-12-08) | Inset ring (negative offset) on the signed-in nav links and the guest nav links + sign-in link, so the ring is never cut off at the top of the screen; a small change to the guest header that D18 otherwise keeps as 014 shipped | FR-038; T065b |

How the plan meets the ones that add behaviour:

- **D2 (FR-044)**: one rule in `apps/web/src/middleware-auth.ts`, beside the existing guest-path rule: the `refresh_token` cookie is present and the path is the homepage → redirect to `HOME_PATH`, locale kept. The redirect happens in the proxy, before any page is rendered, so the homepage is never shown. An expired cookie sends the visitor to the dashboard, whose guard then sends them to sign in, as it does today for any app page.
- **D8 (FR-024)**: the rule is by route and needs no server cookie read. `isGuestOnlyPath` and `pickHeaderSet` in `packages/utils/src/marketing/` is true for `/` and the `GUEST_PATHS`; the middleware sends anyone holding a session cookie away from these pages (FR-044 and the existing guest-path rule), so a visitor who sees them is a guest and the header draws the guest set in the server HTML and keeps it for as long as that page is shown. On every other page (app routes, legal pages, coming-soon pages, not-found, error) the header shows only the wordmark until the session query first settles, then the set the result names; after that it follows the query. Nothing in the layout reads cookies, so the "static marketing pages" follow-up stays open for the homepage; making the pages static is not part of 015. Consequence accepted with this rule: on the two legal pages a guest sees the header links a moment after the page.
- **D15 (FR-026, SC-012)**: a new block `ui/ErrorTooltip` (absolutely positioned, always visible while the error stands, `role="alert"`); `TextField` shows it above its input, on the label's row at the inline-end edge, and `AuthShell` shows the form error above the form. A tooltip is always above what it refers to, never below (owner, 2026-12-07), so it covers neither the next field nor the submit button.
- **D6**: between 1280px and 1439px the side padding is 24px, the gap between items 14px and between links 16px; from 1440px the mockup's 40px, 22px and 24px. T038 measures both languages; if the row still does not fit at 1280px the coordinator moves the switch to the drawer to the smallest width that fits and tells the owner (SC-011).

Also approved by the owner on the finished pages, not now: the English of the new texts (data-model §4.1, list produced by T061).

### Notes (no decision needed)

- **Drawer side**: the mockup draws the signed-in drawer on the start side; both drawers open on the end side, next to the menu button, as shipped (FR-009, FR-018). One class flips both.
- **Guest header and drawer** (FR-009, decision D18): the guest drawer takes the shared drawer design (white panel, plum overlay without blur, 24px slide from its own side); the menu glyph's SVG carries different attributes. The guest header's items, column and focus ring stay as 014 shipped them.
- **Avatar** shows the first letter of the email as today; the mockup draws two-letter initials (FR-006; an existing check reads it).
- **Quiet button** is built with all its states because group F names it; on 015 screens it appears as the icon-only buttons.
- **The tint function ships without a screen that uses it** (FR-012 puts the rule in 015). Showing a computed colour needs a per-element style, which the constitution forbids as an inline style; the calendar feature's plan settles that.
- **Sign-up card at 1280×720**: about 550 to 560px in 594px of room (band padding 24px). T052 measures it with and without a form error.
- **Page loading spinner**: the spec puts it in group A, so the patients and treatment-types loading screens show the Plum & Crimson spinner before their Heartwood page.
- **Speed (SC-007)** is compared on the development server before and after; those timings are noisy and are not production figures.
- **The approved Hebrew error sentence and the kept English one differ in meaning**; both stay.

### Follow-ups seen while reading, not part of 015

**Accepted by the owner (2026-12-07)**:

- Sign-out when the server call fails: the session cookie stays, so the user is still signed in and the homepage rule (FR-044) sends them back to the dashboard. 015 leaves this as it is. A "sign-out failed, try again" message is a follow-up.
- The page root (`html`) keeps the Heartwood beige ground until the calendar, patients, dashboard and treatment-types pages are redesigned, because those pages rely on it. Until then a beige strip shows on overscroll, and `RouteLoadingSpinner` (used only by the `patients` and `treatment-types` loading files, both still Heartwood pages) has no ground of its own, so it sits on the same beige as the page that follows it.

The hard-coded English "Passwords do not match" although a translated key exists; Zod's default English validation messages on the auth forms; static English page titles; the existing guest-path redirect in `middleware-auth.ts` drops the language prefix (T043b); the avatar's hard-coded English accessible label; `typography.css` loads Google Fonts through `@import`; `CLAUDE.md` names old Next.js and React versions; `pickAvatarColorVariant` and `packages/config/eslint.react.cjs` become unused; the constitution's stack section also names Next.js 14 and React 18; `components/ui/icons/*Icon.tsx` (Heartwood screens) and `features/dashboard/atoms/Icon.tsx` stay beside the new `ui/Icon` until those screens are re-skinned.

### Risks

| Risk | Mitigation |
|---|---|
| A restyle silently changes behaviour (FR-006) | Logic files are not rewritten: only `className` strings and wrappers change; the reviewer compares handlers, schemas and API calls against `git diff`; contract §6.1. |
| A hook is lost in the header rewrite (FR-041) | Inventory recorded before the change (Setup) and compared after (Polish); contract §5.1 is the checklist. |
| Tailwind scale names bring Heartwood values into 015 files | Global rule in tasks.md: bracket px values and `pc` names only; a search task in Clean-up. |
| The header row overflows at 1280px in English | Margins and gaps are tighter between 1280 and 1439px (D6); only the search shrinks (230 → 160px); every other item is `shrink-0` and nothing is truncated; T046 measures both languages, and if the row still does not fit the switch to the drawer moves to the smallest width that fits and the owner is told (SC-011). |
| Removing `packages/ui` breaks lint or build configuration, or `pnpm install` restarts the owner's dev servers | Its references are named in data-model §6; the install is its own task at a time the owner agrees to (T045a); typecheck, lint and build run after it. |
| A Cypress run wipes the development database (`cy.resetDb()`) | T070 and T071 forbid running against the development API; the new spec does not call it. |
| Field text falls back to the system typeface (inputs do not inherit it with Preflight off) | `.pc-ui` sets `font-family: inherit` on form controls and each input carries `font-pc` (T003, T016, T035); T070 asserts it. |
| Next.js 16 differences from the implementer's training (root not-found, `global-error`, fonts in a shared module) | Setup task reads the bundled docs; `apps/web/AGENTS.md`. |
| `getTranslations` in the root not-found page (outside the locale layout) | The task allows the fallback of reading the default locale's messages file directly; no hard-coded product name either way. |
| Cypress full-suite failures on `dev` are pre-existing | Only the new and updated specs are run, with the owner's agreement. |

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|---|---|---|
| `app/global-error.tsx` uses inline styles, literal colour values and static text in both languages (Principle VII: no inline styles, tokens only) | FR-031: the last-resort screen must stay readable if stylesheets fail to load. It replaces the root layout, so it has no stylesheet guarantee, no font and no message provider. The file is built this way today. | Tailwind classes or `var(--pc-*)` would render unstyled exactly in the case this screen exists for. |
| The new Cypress spec lives in `apps/web/cypress/e2e/`, not next to a component (Principle VII "tests co-located") | The project's `specPattern` is `cypress/e2e/**/*.cy.ts`, every existing spec lives there, and the spec covers flows across several screens. | Co-locating needs a Cypress configuration change for one feature (same row as 014). |
| `components/ui/Button/buttonClasses.ts` is a function that branches on variant, size and state, kept in `apps/web` (Principle II: pure logic in `packages/utils`) | Tailwind only scans `apps/web/src/**` (`tailwind.config.ts`), so class strings written in `packages/utils` would not be generated | Adding `packages/utils` to Tailwind's content paths couples a pure-logic package to the web app's styling |
| Tests are written after the code and only when the owner approves each `[ASK]` task; the Cypress part of the Definition of Done may stay open until the specs run in CI on the pull request (Principle V) | The owner's standing rule: ask before writing or running any test; fifteen existing specs wipe the database they run against and no local Cypress stack exists | Writing tests first without asking breaks the owner's rule; running Cypress against the development API would wipe its data |
