# Research: App Redesign Foundation (015)

**Feature**: `015-app-redesign` | **Date**: 2026-12-06 | **Spec**: [spec.md](./spec.md)

Each entry: Decision, Rationale, Alternatives considered. Codebase facts were read on branch `015-app-redesign` on 2026-12-06. The visual reference is `apps/web/.impeccable/mocks/round5/app-mockups.html` (tokens and component styles in `round5/src/app.css`); "the mockup" below means that file.

---

## R0. Facts about the codebase that the plan depends on

- **Real versions** (`apps/web/package.json`): Next.js 16.5 (App Router, `src/proxy.ts` instead of `middleware.ts`, `typedRoutes: true`), React 19.3, TypeScript 6.0, next-intl 4.16, Tailwind 3.4 (Preflight disabled), Cypress 16.5, `nextjs-toploader` 3.9. `CLAUDE.md` §2 still says Next.js 14 / React 18; it is out of date. `apps/web/AGENTS.md` requires reading the bundled docs in `apps/web/node_modules/next/dist/docs/` before writing Next.js code.
- **Header today**: `AppHeader.tsx` renders two different `<header>` elements. Guest: 78px, white, Plum & Crimson (`GuestHeader.tsx`, 014). Signed-in and "loading on an app route": 64px (`--header-height: 4rem`), Heartwood, leaf mark, `dashboard.brand` ("קליניקה" / "Clinic Manager"), four pill links, nav hidden at ≤900px. `MobileNavDrawer.tsx` branches on `isAuthenticated` for every element; its signed-in branch uses `Logo` (hard-coded "Clinic Manager"), the `@clinic/ui` `Button` ("open the dashboard") and a "close" caption; it has no sign-out and no email.
- **Header-height users**: `--header-height` and `--page-height` (`tokens.css`) are read by `calendar/CalendarPageClient.tsx` and `calendar/loading.tsx`. `login` and `signup` use `min-h-[calc(100dvh-var(--header-height)-1px)]`; `forgot-password` and `reset-password` use `min-h-screen`. Three places hard-code `min-h-[calc(100vh-71px)]`: `features/dashboard/DashboardPageClient.tsx`, `dashboard/loading.tsx`, `RouteLoadingSpinner.tsx`. `--pc-header-h: 78px` (`plum-crimson.css`) is the homepage's anchor offset. No patients or treatment-types file depends on the header height.
- **Typefaces loaded in `[locale]/layout.tsx`**: Manrope (`--font-sans-display`, the `html` default in `globals.css`), Newsreader (`--font-serif`, referenced by no CSS or component), Bricolage Grotesque and Hanken Grotesk (Heartwood pages), Rubik (`--font-rubik`, Plum & Crimson).
- **CSS Modules left in the repository**: exactly two, `apps/web/src/components/Toast/Toast.module.css` and `packages/ui/src/Button/Button.module.css`. `@clinic/ui` exports only `Button`, and its only importer is `MobileNavDrawer.tsx`.
- **Toasts**: `ToastProvider` wraps the `(app)` layout, but no feature calls `addToast` today (`grep` finds no caller outside `components/Toast/`). The three toast kinds cannot be triggered through the product.
- **System screens**: `[locale]/not-found.tsx`, `[locale]/error.tsx`, `(app)/error.tsx` and `global-error.tsx` hard-code English text; the first three use Heartwood variables, `global-error.tsx` uses inline styles with Heartwood hex values. `app/not-found.tsx` (reached only when the locale layout rejects a segment) is a minimal Hebrew page.
- **Auth pages**: four `'use client'` `page.tsx` files with copy-pasted Heartwood class strings, form errors in literal red hex values, inputs with ids `email`, `password`, `clinicName`, `fullName`, `confirmPassword`, one `button[type="submit"]` each. `reset-password/page.tsx` declares two components in one file and hard-codes the English text "Passwords do not match" although `auth.resetPassword.errors.passwordMismatch` exists.
- **Tailwind theme**: `tailwind.config.ts` overrides the default `fontSize`, `spacing` (1–16), `borderRadius`, `boxShadow`, `lineHeight`, `letterSpacing` and duration names with Heartwood variables. `text-sm`, `p-4`, `rounded-md`, `shadow-md`, `duration-base` are therefore Heartwood values. 014 used bracket values (`h-[46px]`, `text-[15.5px]`) for Plum & Crimson UI.
- **Cypress**: `cypress.config.ts` sets no viewport, so specs run at Cypress's default 1000×660 unless they call `cy.viewport`.
- **Route guard**: `APP_ROUTE_SEGMENTS` (`src/lib/routes.ts`) drives the redirect to sign-in (`middleware-auth.ts`), today's header loading rule (`isAppRoute`) and the 401 handling (`dashboard-api.ts`). `middleware-auth.ts` also sends a holder of the `refresh_token` cookie away from the `GUEST_PATHS` (the auth pages).

---

## R1. One header (FR-018, FR-019)

**Decision**: One header component with two item sets. `AppHeader` stays the single entry rendered by `[locale]/layout.tsx`. It renders **one** `<header data-testid="site-header">` frame (sticky, `--pc-header-h` = 78px including its hairline, white, Plum & Crimson scope) and inside it exactly one of two item-set components:

- `GuestHeader` (014, look unchanged) for signed-out visitors,
- `AppHeaderItems` (new) for signed-in users.

A third state shows only what both sets share, the wordmark alone, at the same height.

**Which set (FR-024, owner's decision D8)**: the header never shows one set and then the other. The rule is by route. `isGuestOnlyPath` and `pickHeaderSet` in `packages/utils/src/marketing/` is true for `/` and the `GUEST_PATHS` (the four auth pages). The middleware sends anyone holding the session cookie away from these pages (FR-044 for the homepage, the existing guest-path rule for the auth pages), so a visitor who sees them is a guest: the header draws the guest set in the server HTML and keeps it for as long as that page is shown. On every other page the header shows the shared items until the session query first settles, then the set the result names, and follows the query from then on. The layout reads no cookie and `AppHeader` takes no sign-in prop, so nothing in 015 stops the homepage from being served static later. No placeholder controls are drawn.

The frame also owns the parts both sets share: the drawer open state and the single `MobileNavDrawer`. The wordmark link (`HeaderBrand`) and the menu button (`HeaderMenuButton`) become small shared components used by both item sets, so the two sets cannot drift in height, wordmark, focus style or phone behaviour.

**Rationale**: The decision "which set" already lives in `AppHeader` (`useCurrentUser` and the path), so a second header component would duplicate it. Today the duplication is the two `<header>` elements with different heights; rendering the frame once removes the 14px jump by construction (SC-009). Each item set is its own file (one component per file), and the guest set keeps its 014 markup, hooks and breakpoints (FR-009).

**Alternatives considered**: (a) Two header components made from a shared `HeaderShell` base and chosen by a parent: equivalent result with one more layer, and the choice logic still needs a parent. (b) One component that takes arrays of items and renders both sets from data: the two sets differ in more than their links (search, bell, menu, call-to-action button, different fold widths), so the data model would be more complicated than two small components.

**Width (owner's decision D6)**: the guest set keeps 014's centred `max-w-[1240px]` column. The signed-in set runs the full width of the window, with the wordmark and the end controls close to its edges: side padding 16px, 24px from `sm`, 40px from 1440px. Margins and gaps tighten before anything folds: between 1280px and 1439px the gap between items is 14px and between links 16px; from 1440px they are the mockup's 22px and 24px. At 1280px the row has 1232px; the six English links and the controls are estimated at roughly 1090 to 1120px with the search at its 160px minimum. Only the search may shrink; every other item is `shrink-0`. No item is ever clipped or shortened with an ellipsis. The coordinator measures the row in both languages (T046); if it does not fit at 1280px, the switch to the drawer moves to the smallest width that fits and the owner is told (SC-011). At phone widths the wordmark sits at the same place signed in and signed out.

## R2. Signed-in item set: layout and fold widths (FR-021 to FR-024, SC-011)

**Decision**:

- Order (start to end): wordmark link, navigation (six links), then at the end side: patient search, notification bell, language switch, avatar with user menu, menu button.
- **≥ 1280px (`xl`)**: all six links and every control are visible. Links fill the header's inner height (77px above the frame's 1px hairline) with a 2px bottom border: transparent when idle, `pc-line` on hover, `pc-teal` when current; current also gets `pc-teal-ink` text and weight 600 plus `aria-current="page"` (not colour alone, FR-021).
- **1280–1439px**: the same row with tighter margins and gaps (side padding 24px, 14px between items, 16px between links); from 1440px the mockup's 40px, 22px and 24px (decision D6).
- **< 1280px**: the navigation folds into the drawer and the menu button appears. No link is ever cut off or shortened with an ellipsis (FR-021, SC-011). Accepted exception to SC-003 (owner, 2026-12-07): between 901 and 1279px the links are in the drawer, one more click than before.
- **≤ 900px**: search, bell and language switch are hidden, exactly as today (`max-[900px]:hidden`). The header then shows wordmark, avatar and menu button, which is the approved phone header. No search or bell is added to the phone header (Clarifications).
- **Session not known yet** (every page that is not guest-only, R1): only the wordmark is shown, at the header's full height; no navigation, search, bell, avatar or menu button and no placeholder boxes. The header's height does not change when the session resolves (edge case "the header does not jump").
- The search field keeps `flex: 0 1 230px` with a minimum width of 160px so the row never wraps at 1280px.

**Rationale**: Keeping today's 900px rule for search, bell and language switch means no control is lost at any width where it exists today (FR-006). The fold for the links has to move from 900px to 1280px because there are six links instead of four.

**Consequence for existing checks**: Cypress runs at 1000px wide by default, where the links are in the drawer. See R16.

**Alternatives considered**: Fold at 1024px with smaller text or an icon-only search: not in the mockup, and English still overflows. Keep the links visible and hide the search between 1000 and 1280px: removes an action that exists today at those widths.

## R3. The drawer (US2-4, FR-023, FR-033)

**Decision**: One `MobileNavDrawer`, Plum & Crimson for both sets, native `<dialog>` with `showModal()` as today (focus trap, Escape and backdrop click unchanged). Props: `open`, `onClose`, `currentLocale`, `variant: 'guest' | 'app'`, `email` (app only).

- Guest content: unchanged from 014 (four links, language switch, sign in, open an account).
- Both variants use one panel design (owner's decision D18): white panel, `pc-ui`, a `pc-hair` hairline on its inner edge, 14px padding, the plum overlay without blur, a 24px slide from its own side. Animations are revisited later.
- App content, as the mockup draws it: wordmark and close button; the six links with an icon each, the current one marked with a `pc-teal-soft` ground, `pc-teal-ink` text, weight 600 and `aria-current="page"`; at the bottom the language switch, the account email and a secondary "sign out" button.
- The "open the dashboard" button and the "close" caption of today's signed-in drawer are removed: Dashboard is the first link of the same drawer, so the action stays available, and the close button stays. Sign-out and the email are added because US2-4 says the drawer shows "the account actions" and the approved phone mockup draws them (owner's decision D4); sign-out calls the same sign-out code as the user menu, extracted into one hook `useSignOut` (`features/auth/api/useSignOut.ts`) so the two places cannot differ.
- The panel opens from the logical **end** side (left in Hebrew, right in English), next to the menu button, as the 014 guest drawer and today's signed-in drawer do. It keeps the shipped width (320px, at most 90% of the window); the backdrop is the mockup's plum overlay without blur for both sets. The signed-in drawer's language switch keeps the hook it has today. The entrance animation is direction-aware (`rtl:`/`ltr:` variants) and is switched off under reduced motion.

**Rationale**: One drawer for both sets is required by FR-018 ("share … phone behaviour"). The mockup draws the signed-in drawer on the start side; the shipped guest drawer (FR-009) opens on the end side. The spec wins over the mockup, so both open on the shipped side; the side is one class on the panel (Notes in plan.md).

**Alternatives considered**: Two drawer components: duplicates the dialog logic. Start side for the app drawer only: guest and app would behave differently on phones.

## R4. Pages that stay Heartwood under the 78px header (FR-007, US2-7, SC-008)

**Decision**: One source for the header height.

- `--pc-header-h: 78px` (`plum-crimson.css`) is the source. The header frame uses it.
- `tokens.css`: `--header-height: var(--pc-header-h)` (was `4rem`). `--page-height` keeps its formula and now resolves to `100dvh − 78px`. The calendar page and its loading file need **no edit**: both already size themselves from these two variables.
- The three hard-coded `calc(100vh-71px)` minimum heights become `min-h-[var(--page-height)]`: `features/dashboard/DashboardPageClient.tsx`, `app/[locale]/(app)/dashboard/loading.tsx` (the only two edits to Heartwood page files, one class each) and `RouteLoadingSpinner.tsx` (moved by 015 anyway). Left at 71px they would add 7px of page scrolling under a 78px header (US2-7).
- Nothing else in the patients, treatment-types or dashboard features reads the header height (R0).

**Rationale**: The legacy variable stays as an alias because Heartwood calendar files still read it; it is deleted with the calendar feature. One source means the header, the calendar, the auth pages and the homepage anchors cannot disagree.

**Alternatives considered**: Change `--header-height` to `78px` and leave `--pc-header-h` separate: two sources for one number.

## R5. Extending the Plum & Crimson tokens (FR-010 to FR-012, FR-015)

**Decision**: Add to `apps/web/src/styles/design-system/plum-crimson.css` and map in `tailwind.config.ts` (`pc` colour group and `pc-*` shadow, radius, easing and animation names). Values are taken from the mockup's `src/app.css`. Full table in data-model.md §1.

- **Neutrals**: `--pc-ground #f6f6f8` (page ground), `--pc-fill #f4f4f7`, `--pc-fill-2 #ececf1`, `--pc-line #dadce2` (faint lines and the secondary button's edge), `--pc-field #8a8e98` (the edge of text fields and of the Google button, the mockup's value; owner's decision D5), `--pc-nav #4c4652` (idle navigation and icon-button text), `--pc-overlay` (drawer backdrop).
- **Control edges (owner's decision D5)**: exactly as the mockup draws them. The search field and the language switch track have no edge. The secondary button has a 1px inset `pc-line` edge. Text fields and the Google button have a 1px inset `pc-field` edge. Resting edges are not held to 3:1 (FR-037); each such control is recognisable by its label, icon or text, and its focus indicator meets 3:1.
- **Meaning**: `--pc-ok / -bg`, `--pc-warn / -bg`, `--pc-err / -bg`, `--pc-info / -bg`, `--pc-soon-ink` (text on lavender for the "coming soon" badge).
- **Appointment status**: `--pc-status-scheduled`, `-confirmed`, `-completed`, `-cancelled`, `-no-show`. Tokens only: no 015 screen shows an appointment status; the status badge is built by the calendar feature (FR-016).
- **Colours that repeat another (owner's decision D1)**: in the approved mockup four of these colours equal another one (warning = tint 4, information = tint 2, "confirmed" = success, "cancelled" = error). The approved values are kept. With eight tints around the colour wheel, four meanings and five statuses, hue alone cannot keep seventeen roles apart; form does: a message has an icon and text, a status is a dot with a label, a tint is a block's ground (FR-011).
- **Treatment tints**: `--pc-tint-5…8-bg/-fg` join 014's four.
- **Shadows and motion**: `--pc-shadow-pop` (menu, search results, toast), `--pc-shadow-chip` (active language chip); Tailwind `ease-pc`, `animate-pc-spin`, `animate-pc-drawer-in-left/-right`, `animate-pc-toast-in/out`.
- **Radii**: Tailwind `rounded-pc-sm 6px`, `pc-md 8px`, `pc-lg 10px`, `pc-xl 12px`, `pc-2xl 14px`.
- **No accent alias**: the mockup's `--accent` existed to switch variants. The owner chose teal, so the action colour is `pc-teal` (hover `pc-teal-ink`, text and links `pc-teal-ink`, selected ground `pc-teal-soft`); crimson is the primary button of the auth pages and the guest call to action only.
- **Sizes**: font sizes, heights and paddings are written as bracket pixel values inside the building blocks (014's convention), never with the Heartwood-backed scale names (`text-sm`, `p-4`, `rounded-md`, `shadow-md`, `duration-base`). Consistency (FR-015) comes from each control being one building block.

**Contrast** (WCAG relative luminance, computed 2026-12-06): white on teal 4.94; white on teal-ink 6.84; white on crimson 5.73; `pc-nav` on white 9.11; teal-ink on white 6.84, on teal-soft 5.76, on ice 5.93, on ground 6.34; body on ground 10.88; quiet on white 5.72, on fill 5.21, on ground 5.30, on ice 4.96; err on white 6.54, on err-bg 5.55; ok on ok-bg 5.72; info on info-bg 7.19; warn on warn-bg 6.38; soon-ink on lavender 7.70; white on err (the error tooltip) 6.54; field edge (`pc-field`) on white 3.28, on ground 3.04, on ice 2.84 (resting edges are not held to 3:1, FR-037); teal focus ring on white 4.94, on ground 4.57, on ice 4.28; tints 5–8 between 6.72 and 8.61. Plain teal on ice is 4.28, so text on ice uses teal-ink (FR-037); the teal "coming soon" icon on ice is a decorative graphic.

**Rationale**: Constitution VII allows extending Plum & Crimson and forbids extending Heartwood and literal colours in components.

**Alternatives considered**: A `pc` font-size and spacing scale in the Tailwind theme: more names to keep in step with the mockup for no gain while every size lives inside one block.

## R6. The treatment-tint rule (FR-012)

**Decision**: The rule is defined once, as a pure function, and written down in data-model.md §2.

- The eight swatches are fixed pairs (`--pc-tint-1…8-bg/-fg`).
- Any other saved colour `C`: background = `C` mixed 16% into white; text = `C` mixed 38% into `#1d1420`. With these ratios the text-to-background contrast is at least 5.0:1 for every sRGB colour (worst cases: white 5.03, yellow 5.23; swept over the sRGB cube in steps of 5), so AA holds for any colour code.
- `packages/utils/src/treatment-type/treatmentTint.ts` exports `treatmentTint(colorHex: string): { background: string; foreground: string }`: a swatch's colour returns its fixed pair, any other valid hex returns the computed pair, an empty or invalid value returns the neutral pair (tint 8).

015 delivers the tokens and the function. No 015 screen shows a treatment colour; the first users are the calendar and the treatment-types features. The existing `tintTreatmentColor` / `inkTreatmentColor` (`packages/utils/src/calendar/`, Heartwood variables) stay untouched until the calendar moves.

**Rationale**: FR-012 makes the rule part of 015's design language and requires AA for "any custom colour"; only a function can be proved against every colour (Principle II puts the maths in `packages/utils`, Principle V gives it a Jest sweep). Writing it now keeps the calendar and treatment-types features from each inventing a version.

**Alternatives considered**: Document the rule only: nothing would verify the AA claim. CSS `color-mix()` at the point of use: cannot be unit-tested, and each screen would repeat the ratios.

**Note for the area features**: showing a computed colour on an element needs a `style` attribute or a per-element CSS variable. The constitution forbids inline styles, and the Heartwood calendar already uses them. That is for the calendar feature's plan to settle; 015 adds no inline style except in `global-error.tsx` (R12).

## R7. Building blocks: which, and where (FR-016, FR-017, group F)

**Decision**: Shared blocks live in `apps/web/src/components/ui/<Name>/<Name>.tsx`, one component per file, Tailwind and `pc` tokens only. 015 builds only what its screens use:

| Block (group F) | File | Used by |
|---|---|---|
| Button: primary (teal), crimson, secondary, quiet; sizes md 40px / lg 46px; icon-only; loading and disabled states; renders `<button>` | `ui/Button/Button.tsx` | auth submit (crimson, lg, full width, loading), error "try again", drawer sign-out, bell, drawer close, toast dismiss |
| Link styled as a button (same class map, renders the locale-aware `Link`) | `ui/ButtonLink/ButtonLink.tsx` | "back to dashboard", "back to home page" |
| Shared class map for the two above (plain `.ts`, no component) | `ui/Button/buttonClasses.ts` | Button, ButtonLink |
| Text link (a class string, not a component: the auth pages apply it to the language-aware `Link`, R9) | `ui/TextLink/textLinkClasses.ts` | links between the auth pages |
| Text field with label, help text and an error tooltip above the input; `type="password"` is the password field | `ui/TextField/TextField.tsx` | the four auth forms |
| Card (raised surface) | `ui/Card/Card.tsx` | auth card |
| Inline message: error, success, information | `ui/InlineMessage/InlineMessage.tsx` | messages that are part of a page's state (the reset page's invalid-link state) |
| Error tooltip (absolutely positioned, always above what it refers to; decision D15) | `ui/ErrorTooltip/ErrorTooltip.tsx` | field errors (through `TextField`) and form errors (through `AuthShell`) on the auth pages |
| Spinner | `ui/Spinner/Spinner.tsx` | Button loading state, page loading spinner |
| Icon set (mockup paths) | `ui/Icon/Icon.tsx` | header, drawer, toasts, messages, system screens |
| Pastel band (ice ground with the mockup's angled shapes; its own shape data in `bandShapes.ts`, 014's `AngledShapes` untouched) | `ui/PastelBand/PastelBand.tsx` | auth pages, "coming soon" pages, not-found |
| Centred message (icon or code, heading, text, actions) | `ui/CenteredMessage/CenteredMessage.tsx` | "coming soon", not-found, error screens |
| "Coming soon" placeholder | `ui/ComingSoon/ComingSoon.tsx` | Reminders and Receipts pages (later: patient page sections, revenue tile) |
| Focus ring | CSS rule in `plum-crimson.css` (`.pc-ui`) | every 015 screen |

Blocks that already exist as components are restyled in place and keep their files, props, behaviour and hooks: the search field with its results list (`GlobalPatientSearch`, `GlobalPatientSearchResults`), the menu (`UserMenu`), the avatar (`Avatar`), the language switch (`LanguageSwitcher`, tone `default` becomes the app's segmented look; `marketing` and `onPlum` unchanged), the wordmark (`Wordmark`, unchanged), the progress bar (`NavigationProgress`) and the toast (`Toast`, `ToastProvider`).

**Not built in 015** (no 015 screen uses them; look fixed by the mockup): dialog frame, table, switch, checkbox, select and date fields, segmented view switch, status badge, tint badge, danger buttons, side menu, skeleton, inline (in-card) "coming soon" row, a warning inline message, a generic menu component. The quiet button is built because group F names it; on 015 screens it appears as the icon-only buttons.

**Rationale**: `packages/ui` is not scanned by Tailwind (`content: ['./src/**/*.{ts,tsx}']`), its only component is a CSS-Modules button, and the blocks need the app's locale-aware `Link`. `apps/web/src/components/ui/` already holds shared icons.

**Why `Icon` is new**: the header imports `Icon` from `features/dashboard/atoms/` today, a Heartwood feature folder whose glyphs differ from the mockup's. The new set holds only the glyphs 015 uses.

**Alternatives considered**: Put the blocks in `packages/ui`: needs a Tailwind content change, a way to inject `Link`, and keeps a package with one consumer. A generic `Menu` and `SearchField`: each has exactly one user in 015.


**Icons already in the code**: `apps/web/src/components/ui/icons/` holds 19 one-icon components (`CalendarIcon.tsx` …) used by 14 Heartwood files, and `features/dashboard/atoms/Icon.tsx` is a second name map. 015 does not extend either: the navigation, the drawer, the toasts and the messages pick an icon by a name held in data (`appNavItems.ts`, the toast kind), which a name map serves directly, and the mockup's icon set is drawn at a different stroke weight. The two older sets stay for the screens that use them and are folded into `ui/Icon` when those screens are re-skinned (follow-up in plan.md).

## R8. Plum & Crimson scope for 015 screens (FR-008, FR-014, FR-038)

**Decision**: One CSS class `pc-ui` in `plum-crimson.css`: `font-family` Rubik (`var(--font-rubik)`, system fallback), `color: var(--pc-body)`, and the focus ring `.pc-ui :focus-visible, .pc-ui:focus-visible { outline: 2px solid var(--pc-teal); outline-offset: 2px }`. It is set on the root of the signed-in item set and on the drawer's panel in both variants (not on the shared frame), the toast container, the auth band, the system screens, the "coming soon" pages and the page loading spinner. Inside the site header the ring must be the same for both sets (FR-018), so 014's header rule (offset 3px) is widened from the guest header and guest drawer to the whole header frame, `[data-testid='site-header'] :focus-visible`, placed after the `.pc-ui` rule; the signed-in set and its drawer therefore get the 3px offset the guest set ships with (decision D14). The `.pc-page` rule stays as it is.

Preflight is off, so every block resets what it needs itself (`m-0` on headings and paragraphs, `list-none p-0` on lists, `border-solid` with every border, `bg-transparent` on plain buttons).

**Rationale**: The global `:focus-visible` rule is the Heartwood terracotta outline and the `html` default typeface is Manrope; both must stay for Heartwood pages. A scope class changes them only inside 015's screens and also covers plain links inside text, which per-component utilities would miss.

**Alternatives considered**: Change the global focus ring and the `html` typeface to Plum & Crimson: changes every Heartwood page (FR-007, SC-008).

## R9. Auth pages (FR-025, FR-026, US3)

**Decision**:

- Shared frame `features/auth/components/AuthShell.tsx`: `PastelBand` with `min-h-[var(--page-height)]`, the card centred, padding that lets the page scroll on short windows and phones. All four pages use it, so `forgot-password` and `reset-password` stop being one header taller than the window.
- Each page keeps its form logic, schema, API call, messages and redirects exactly; only the markup changes to `Card`, `TextField`, `Button` (crimson, lg, full width, loading while submitting), `ErrorTooltip` (field and form errors), `InlineMessage` (the invalid-link message, which is a page state) and the text-link classes. The links between the pages are the language-aware `Link` from `@/i18n/routing`, with the same destinations, so they keep the visitor's language (owner's decision D10, FR-006). The confirmation states of forgot-password and reset-password keep their own heading and sentence as today; the no-token state of reset-password, which has no heading today, gets the page's existing title (FR-039). Input ids, the single `button[type="submit"]`, the Google link (`/api/auth/google`, full-page navigation) and its `aria-hidden` icon stay.
- Errors (owner's decision D15, FR-026): field and form errors are `ErrorTooltip`s, absolutely positioned and always above what they refer to, never below. A field error sits above its input, on the label's row at the inline-end edge. The form error sits above the form, over the gap under the subtitle (`AuthShell`'s `formError`). A tooltip is visible for as long as the error stands, has `role="alert"`, and covers neither the next field nor the submit button. The card's height never changes with errors.
- Inputs do not inherit the typeface here (Preflight is off and `globals.css` resets only `button`), so the `.pc-ui` scope sets `font-family: inherit` on form controls and each input carries `font-pc` (FR-014).
- `TextField` adds `aria-invalid` and `aria-describedby` for its error text (accessible names kept or improved, FR-039) and a rule so browser autofill does not change the text colour or leave a dark fill (edge case).
- The pages stay client `page.tsx` files as today. `reset-password/page.tsx` is split because it declares two components: the form component moves to `features/auth/components/ResetPasswordContent.tsx`, its schema moves unchanged to `features/auth/lib/resetPasswordForm.ts` (Principle II: no validator in a component file), and the page keeps the `<Suspense>` wrapper.
- Card size: 420px wide, padding 32px (24/20px on phones). The tallest card (sign-up: heading, sub-line, four fields, button, link) is about 550 to 560px. The room at 1280×720 is 720 − 78 = 642px; the band's top and bottom padding is therefore 24px (the mockup's 48px would leave 546px), which leaves 594px (SC-012). The card must fit 1280×720 in every state; because errors take no space, its height is the same in all of them, and the card's spacing is tightened if needed. T052 measures it.
- Wording: every existing text stays (FR-035). Where the mockup shows other words for an existing text (the sign-in heading, the error sentence, a password placeholder), the message files win; no placeholder is added.

**Rationale**: FR-006 forbids behaviour change; the smallest change that removes all Heartwood styling is to swap the markup for shared blocks.

**Alternatives considered**: Thin server `page.tsx` plus one client form component per page: the constitution requires that shape for dashboard pages only, and it would move four working forms for no visual gain.

**Not fixed here (existing behaviour, listed for the owner)**: the "Passwords do not match" text is hard-coded English although a translated key exists; Zod's default validation messages are English.

## R10. "Coming soon" pages and their routes (FR-028 to FR-030, US4)

**Decision**:

- Routes `apps/web/src/app/[locale]/(app)/reminders/page.tsx` and `.../receipts/page.tsx`: thin Server Components that own the page metadata (`generateMetadata` reading `dashboard.nav.reminders` / `.receipts`, so the tab title is in the page's language and uses approved wording; the other app pages' static English titles are an existing problem and are not copied) and render `<ComingSoonPageClient feature="reminders" />` / `feature="receipts"`.
- `features/coming-soon/ComingSoonPageClient.tsx` (`'use client'`): `PastelBand` + `ComingSoon` with the feature's icon (chat / receipt), the "coming soon" badge, heading, text and a secondary "back to dashboard" link. No data, no React Query, no fields.
- `APP_ROUTE_SEGMENTS` gains `reminders` and `receipts`. That alone sends signed-out visitors to sign-in with `next=` (FR-030) and applies the 401 handling. The pages are built before the header's links to them (tasks, Phase 3).
- Navigation labels: `dashboard.nav.reminders` "תזכורות" / "Reminders", `dashboard.nav.receipts` "קבלות" / "Receipts".
- Texts (Hebrew approved in the mockup round): Reminders: heading "תזכורות בוואטסאפ" and the short sentence "התכונה עדיין לא זמינה.", with no description of what the feature will do (owner's decision D7, FR-028). Receipts: the mockup draws no Receipts page; its only approved texts are the label "קבלות", the badge "בקרוב" and the line "התכונה עדיין לא זמינה." (building-blocks sheet). The page uses exactly those and nothing more.

**Rationale**: One client component for both routes avoids two identical files; the page files stay the thin shell the constitution asks for.

**Alternatives considered**: `RemindersPageClient` and `ReceiptsPageClient` next to each page: two files with the same body.

## R11. Wordmark (FR-020, SC-010)

**Decision**: The signed-in header and the drawer use the existing `Wordmark` component (`features/marketing/components/Wordmark/`, reads `marketing.wordmark`) through the shared `HeaderBrand` link. The link's accessible name uses the existing `header.guest.homeAria` text with the wordmark. `dashboard.brand`, `Logo.tsx` and the leaf mark are removed. The browser tab title takes the product name from the same key (owner's decision D19): `[locale]/layout.tsx` returns `title: { default: wordmark, template: '%s · ' + wordmark }` from `generateMetadata`, and the literal "Clinic Manager" title and template leave `app/layout.tsx`. After 015 the product name is `marketing.wordmark` only: one edit per language changes the header (both sets), the drawer, the footer and the tab title.

**Rationale**: FR-020 asks for the same single place as the homepage. The component stays in its 014 folder: moving it would touch 014 files for no behaviour change.

## R12. Not-found and error screens (FR-031, US5)

**Decision**:

- New message namespace `system` (`notFound.{code,title,body,home}`, `error.{title,body,retry}`) in both languages. Hebrew comes from the mockup; English keeps the sentences the screens show today, except the not-found link's new text. The screens stop hard-coding English.
- `[locale]/not-found.tsx` (Server Component): `PastelBand` + `CenteredMessage` (code "404", heading, text, and one primary `ButtonLink`, language-aware, to the home page `/` with the text of `system.notFound.home`, "back to the home page"; owner's decision D2). A signed-in user who follows it arrives at the dashboard, because the middleware sends a holder of the session cookie from the homepage to the dashboard (FR-044). Hooks `not-found-page` and `not-found-home-link` stay.
- `(app)/error.tsx` and `[locale]/error.tsx` (client, inside the locale layout's providers): `CenteredMessage` on the grey ground with the alert icon, heading, text, the error code alone when there is one (the digest, with no label and no message key for one; owner's decision D9) and "try again" (`error-boundary-retry`, calls `reset`); no second action is added (owner's decision D3). Containers keep `app-error-boundary` and `error-boundary`. Sentry reporting unchanged.
- `app/not-found.tsx` (root, no locale): the code, heading, sentence and the same one link to `/` (`system.notFound.home`) in the default language through `getTranslations` with the default locale (or a translator built from the default messages file); it renders its own `<html>` and `<body>` as today and keeps `root-not-found`.
- `app/global-error.tsx`: restyled with Plum & Crimson values as **inline styles**, with Rubik through its font variable and a system fallback, because it must stay readable if no stylesheet or font loads (FR-031). It has no locale and no message provider, so it shows the heading, the sentence and the button in Hebrew and English together. Hook `global-error-boundary` stays. This is the one justified deviation from "no inline styles, no literal colours" (Complexity Tracking); the file is already built this way today.
- Fonts: the `next/font` definitions move to `apps/web/src/app/fonts.ts` so the root not-found page can use Rubik as well.

**Actions (owner's decisions D2, D3)**:

1. Not-found: one link, to the home page `/`, as the mockup draws it. The message key is `system.notFound.home`.
2. Error screens: "try again" only. The second link the mockup draws is not added.

**Homepage for signed-in users (FR-044, decision D2)**: `apps/web/src/middleware-auth.ts` gets one new rule beside the existing guest-path rule: the `refresh_token` cookie is present and the path is the homepage → redirect to the dashboard, language prefix kept (`/` → `/dashboard`, `/en` → `/en/dashboard`). The redirect happens before any page is rendered, so the homepage is never shown. An expired cookie sends the visitor to the dashboard, whose guard then sends them to sign in. The legal pages stay open to signed-in users.

With `localePrefix: 'as-needed'` the proxy sends unknown first segments to the localized not-found page, so the root page is reached only by paths the proxy does not handle.

## R13. Toasts (FR-032, US5-1)

**Decision**: `Toast.tsx` and `ToastProvider.tsx` are restyled with Tailwind and `pc` tokens (white surface, `pc-shadow-pop`, 10px radius, a 26px icon tile in the kind's meaning colours, a dismiss icon button); `Toast.module.css` is deleted. Kinds, the bottom / inline-end position, the 4 s auto-dismiss, the 220 ms exit, `role="status"` and `aria-live="polite"` stay. On phones the container spans the width with 16px margins, as the mockup draws it. Enter and exit are a short fade with a 8px rise, off under reduced motion. The dismiss button's label comes from a new message `toast.dismiss` (Hebrew "סגירה", English "Dismiss notification", today's text).

No test-only toast page is added (owner's decision D12). Nothing in the product calls `addToast` (R0), so 015 restyles the toasts and the owner confirms the look when a feature first shows one (SC-015).

## R14. Progress bar and page loading spinner (group A)

**Decision**: `NavigationProgress` passes `var(--pc-teal)` to `nextjs-toploader` (with `shadow={false}`, as the file has it, the library only writes the colour into a `background` rule, so a CSS variable works). `RouteLoadingSpinner` renders the shared `Spinner` (teal on `pc-line`) centred in `min-h-[var(--page-height)]`, takes its label from `common.loading`, and sets no background of its own, so the ground shown is the page's own (Heartwood for the two pages that use it today).

**Rationale**: A grey ground behind the spinner would flash before the beige Heartwood page that follows.

## R15. What 015 deletes (FR-043)

**Decision**: Deleted because 015 moves their last user:

- Files: `apps/web/src/components/Toast/Toast.module.css`; `apps/web/src/components/Logo/Logo.tsx`; the whole `packages/ui` package (`Button.tsx`, `Button.module.css`, `css-modules.d.ts`, config files), with its entries in `apps/web/package.json`, `apps/web/next.config.mjs` (`transpilePackages`) and `packages/config/eslint.base.cjs`. `pnpm install` then refreshes the lockfile; it is a separate step at a time the owner agrees to, because relinking `node_modules` can restart the running dev servers.
- Typeface: Newsreader (`--font-serif`), which nothing references.
- Message keys: `dashboard.brand`, `header.cta.openDashboard`, `header.searchPlaceholder` (unused).
- Tailwind theme: keyframes and animations `cm-drawer-in` and `cm-spin` (their only users are the drawer and the spinner). `cm-pulse-dot` and `cm-spin-slow` lost their users in 014 and are removed in the same edit.
- `tokens.css`: the variables only the deleted `Button.module.css` read (`--color-button-*`, `--color-danger-bg*`, `--color-danger-fg`, `--color-focus`, `--color-surface-hover`).

**Kept** (still used by pages not yet moved, or not 015's to judge): Manrope (`html` default typeface for Heartwood pages), Bricolage Grotesque and Hanken Grotesk, every Heartwood colour, `tokens.css` otherwise (including the M7.5 `--color-*` set that `design-tokens.cy.ts` checks), `dashboard.css`, `features/dashboard/atoms/Icon.tsx`, `pickAvatarColorVariant` in `packages/utils` (the header avatar stops using it; it is tested library code and is left for the owner to decide).

**Rationale**: FR-043: each file goes with its last user, and nothing a Heartwood page still needs is touched. `packages/ui` is removed with the header work rather than left as an empty package (owner's decision D11).

## R16. Existing Cypress specs affected (FR-042)

No test is written or run in planning. The list, from reading `apps/web/cypress/e2e/`:

| Spec | What stops holding | Why |
|---|---|---|
| `design-tokens.cy.ts` | "exposes `--font-serif` on body" | Newsreader is removed (R15). The other tokens it checks stay. |
| `not-found.cy.ts` | its comment says "Heartwood-styled"; the assertion that the link "contains 'dashboard'" | The link goes to the home page with a new text (decision D2, R12). |
| `global-header.cy.ts` | its signed-in visits to `/` and the outside-click on `marketing-home` | A signed-in visit to `/` is redirected to the dashboard (FR-044); they move to `/privacy`. |
| `homepage-redesign.cy.ts` | the signed-in `footer-dashboard` check on `/` | Same; it moves to `/privacy`. |
| `dashboard-quick-actions.cy.ts` | clicks on `appnav-calendar`, `appnav-patients`, `appnav-treatment-types` | Runs at the default 1000px width, where the six links are in the drawer (R2). Holds again once the test window is 1280px wide (decision D13). |
| `dashboard-navigation.cy.ts` | clicks on `appnav-patients`, `appnav-dashboard` | Same. |
| `dashboard-rtl-motion.cy.ts` | reads the text of `appnav-dashboard` (does not click it) | Still passes on a hidden element, but no longer checks what a user sees at 1000px. |
| `site-header-v2.cy.ts` | nothing (guest header only); its header comment describes the old header | Comment only. |

Checked and expected to hold: the rest of `global-header.cy.ts` (hooks kept, avatar still shows the first letter of the email, no "Sign in" text in the signed-in header), `global-patient-search.cy.ts` (search still visible at 1000px, hooks kept), `error-boundary.cy.ts` (English "Try again" kept, hooks kept), `signup-login.cy.ts`, `password-reset.cy.ts`, `auth-google.cy.ts` (ids, the single submit button, English texts and the Google link kept), `language-switch.cy.ts`, `locale-persistence.cy.ts`, `global-401-redirect.cy.ts`, the rest of `homepage-redesign.cy.ts`. The specs are also searched for assertions that a signed-in user can open `/` or that an auth-page link has an unprefixed `href` (T069).

**Database warning**: 15 of the 33 existing specs call `cy.resetDb()` (`cypress/support/commands.ts`), which posts to `/test/reset-and-seed` and wipes every table of the API's database. They are never run against the owner's development API; only against a separate test stack the owner names (tasks T070, T071).

**Viewport (owner's decision D13)**: `viewportWidth: 1280, viewportHeight: 800` is set once in `cypress.config.ts`, with the small spec edits above. The specs run on a separate test stack (CI has one). New coverage that Principle V asks for (header at both widths, drawer, "coming soon" pages and their redirect, the homepage redirect, system screens in Hebrew, auth pages' look-independent checks) is listed as `[ASK]` tasks. Toasts are not covered: no screen shows one in 015 (decision D12).

## R17. Typeface loading (FR-014)

**Decision**: Rubik is already loaded for every route by the locale layout (014). 015 screens get it through `.pc-ui`. Newsreader is removed; the other three families stay for Heartwood pages. Definitions move to `app/fonts.ts` (R12).

## R18. Motion (FR-040)

**Decision**: Only the drawer entrance, the menu and results list (no animation, they appear at once), toasts (fade and 8px rise) and the progress bar move. Every animation utility is paired with `motion-reduce:animate-none`, and `globals.css` already forces near-zero durations under `prefers-reduced-motion: reduce`.

## R19. Performance (SC-007)

**Decision**: No new dependency; one typeface fewer; the header loses the backdrop blur; the two new pages are static text. Nothing in 015 adds a request. The comparison in SC-007 is done by the coordinator on the finished screens (quickstart.md).
