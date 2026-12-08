# UI Contract: one header, auth pages, system screens, "coming soon" pages, toasts

**Feature**: `015-app-redesign` | **Date**: 2026-12-06

015 exposes no API. Its external interface is the set of URLs, the header's behaviour at each width, the rendered landmarks and the test hooks that Cypress relies on. Anything not listed here is free to change during implementation.

## 1. Routes

Hebrew is the default locale and has no prefix; English is under `/en`.

| URL | Rendering | Header set | Change in 015 |
|---|---|---|---|
| `/` | Server Component (014) | guest set, at once; a visitor holding the session cookie is redirected to the dashboard by the middleware before the page renders, language prefix kept (`/` → `/dashboard`, `/en` → `/en/dashboard`; FR-044) | header; the redirect |
| `/privacy`, `/terms` | Server Components (014) | wordmark only until the session check settles (owner, 2026-12-07), then the guest set signed out or the signed-in set signed in (§2.1) | header only (same 78px in every state); open to signed-in users (FR-044) |
| `/login`, `/signup`, `/forgot-password`, `/reset-password` | client `page.tsx` as today | guest set, at once | body restyled (group B); links between them keep the language (D10); errors are tooltips (D15); otherwise no behaviour change |
| `/dashboard`, `/calendar`, `/patients`, `/patients/...`, `/treatment-types` | unchanged | signed-in set | Heartwood bodies unchanged; they fit under 78px |
| **`/reminders`** | NEW: thin Server Component `page.tsx` → `ComingSoonPageClient`; tab title from `dashboard.nav.reminders` in the page's language | signed-in set, "Reminders" current | "coming soon" page |
| **`/receipts`** | NEW: same | signed-in set, "Receipts" current | "coming soon" page |
| any unknown address under a locale | `[locale]/not-found.tsx` | as the visitor's state (§2.1) | restyled, translated; its one link goes to the home page `/` (D2) |
| paths the proxy does not handle (rare; the proxy sends unknown first segments to the localized not-found page) | `app/not-found.tsx` (own `<html>`) | none | restyled, default language |
| `/test-throw` (existing, test-only; not an app-route segment, so not guarded) | unchanged | the visitor's set (guest when signed out, as the existing check visits it) | reaches the restyled in-app error screen |

`reminders` and `receipts` are added to `APP_ROUTE_SEGMENTS`. Consequences, all through existing code: a signed-out visitor is redirected to `/login?next=<path>` (FR-030); a 401 on these pages is handled like on every app page. The header follows §2.1, as on every app page. No API call is made by either page.

## 2. The header

One `<header data-testid="site-header">` for every page and every state. It is sticky at the top, white, `78px` high (`--pc-header-h`, hairline included, `box-sizing: border-box`), and never changes height between the guest set, the signed-in set and the shared-items state (SC-009).

### 2.1 Which set is shown

The header never shows one set and then the other (FR-024, owner's decision D8). The rule is by route; the layout reads no cookie and `AppHeader` takes no sign-in prop.

| Page | Session check not settled yet | Signed in | Signed out |
|---|---|---|---|
| Guest-only pages: `/` and the four auth pages (`isGuestOnlyPath` and `pickHeaderSet` in `packages/utils/src/marketing/`) | guest set, in the HTML the server sends | guest set (the middleware sends a holder of the session cookie away before the page is served; right after a client-side sign-in the page is left at once) | guest set |
| Every other page (app routes, legal pages, "coming soon" pages, not-found, error) | shared items only: the wordmark only (linking to `/`), in the signed-in set's full-width row inside a `pc-ui` scope (owner, 2026-12-07) | signed-in set | guest set (on app routes the route guard redirects anyway) |

- On a guest-only page the guest set stays for as long as that page is shown, whatever the session query says.
- The shared-items state has the header's full height and no navigation, search, bell, avatar, sign-in or sign-up, no menu button, no drawer and no placeholder boxes.
- Once the session query has settled for the first time, the header follows it.
- Accepted consequence: on the two legal pages a guest sees the header links a moment after the page.

### 2.2 Signed-in set, by width

Order from the start side: wordmark link · navigation · (end side) search · bell · language switch · avatar with menu · menu button.

| Width | Visible in the header | In the drawer |
|---|---|---|
| ≥ 1280px | wordmark, six links, search, bell, language switch, avatar | (no menu button) |
| 901–1279px | wordmark, search, bell, language switch, avatar, menu button | six links, language switch, email, sign out |
| ≤ 900px | wordmark, avatar, menu button | six links, language switch, email, sign out |

- The six links, in this order: Dashboard `/dashboard`, Calendar `/calendar`, Patients `/patients`, Treatment types `/treatment-types`, Reminders `/reminders`, Receipts `/receipts` (FR-021).
- Current page: the link whose path the current path starts with gets `aria-current="page"`, a 2px teal bottom border, teal-ink text and weight 600. Idle links: `pc-nav` text, transparent border, `pc-line` border on hover.
- The row never wraps and never overflows the window at any width from 360px up, in both languages (SC-011). The search field is the only item that shrinks (from 230px down to 160px); nothing else shrinks, clips or overlaps.
- The aim is the full row from 1280px. If it does not fit there in both languages with the tighter gaps, the switch to the drawer moves to the smallest width that fits, and the owner is told that width (SC-011).
- Accepted exception to SC-003 (owner, 2026-12-07): between 901 and 1279px the links are in the drawer, one more click than before.
- The guest set keeps 014's centred 1240px column. The signed-in set runs the full width of the window: side padding 16px, 24px from 640px, 40px from 1440px, so the wordmark and the end controls sit close to the window's edges (owner's decision D6). Between 1280px and 1439px the gaps are tighter (14px between items, 16px between links); from 1440px they are the mockup's (22px, 24px). No item is ever clipped or shortened with an ellipsis; if the row cannot fit, the navigation is in the drawer.
- Bell: icon button with the indicator dot it has today (now crimson with a white ring); activating it does nothing, as today. Label from `dashboard.bell`.
- Search, language switch, user menu (email, Profile, Settings, Sign out): behaviour, keyboard handling and focus handling exactly as today (FR-022, FR-038).
- Focus ring: 2px teal with a 3px offset on every control of the header and its drawers, in both sets (FR-018).

### 2.3 Guest set

As delivered by 014: same markup, hooks, breakpoints and look. The only edits are internal: it is rendered inside the shared frame and uses the shared wordmark link and menu button.

## 3. The drawer

One native `<dialog data-testid="mobile-nav-drawer">`, opened with `showModal()` by the menu button. `data-guest` is present for the guest set and absent for the signed-in set (as today).

- Opens from the logical **end** side (left in Hebrew, right in English) for both sets; width `min(20rem, 90vw)` as shipped (the mockup draws 316px); backdrop `pc-overlay`, no blur. Both sets use one component and one panel design (owner's decision D18): white panel, class `pc-ui`, a `pc-hair` hairline on its inner edge, 14px padding. Animations are revisited later.
- Closes on: the close button (`mobile-nav-drawer-close`), Escape, a click on the backdrop, choosing a link, and sign-out. Focus returns to the menu button (native dialog behaviour, as today).
- Guest content: 014's content (wordmark link, close button, four links, language switch, sign-in and "open an account" links) with its markup, classes, hooks and texts unchanged.
- Signed-in content, top to bottom: wordmark link and close button; `<nav aria-label={header.nav.labelMobile}>` with the six links, each with its icon, 48px rows, the current one with `aria-current="page"`, teal-soft ground, teal-ink text and weight 600; at the bottom the language switch, the account email (`dir="ltr"`, truncated) and a secondary full-width "sign out" button (both absent while the session is still loading).
- Every text comes from the message files in the page's language (FR-023).
- Entrance, for both sets: 240ms, a 24px slide from its own side with a fade; none under reduced motion.

## 4. Landmarks and headings (FR-039)

- One site header (`site-header`) and one `<main>` per page (the guest drawer's content keeps the `<header>` and `<footer>` elements 014 gave it inside the dialog). The auth pages, the "coming soon" pages and the system screens render their content inside `<main>`.
- Exactly one `<h1>` per page and per state: the auth card's heading (each state of forgot-password and reset-password has its own, from its existing keys); the "coming soon" title; "Page not found"; "Something went wrong".
- Header navigation: `<nav aria-label={header.nav.label}>`; drawer navigation: `<nav aria-label={header.nav.labelMobile}>`.
- Decorative graphics (band shapes, icons, the wordmark's mark, the spinner without a label): `aria-hidden="true"`.
- Fields: every input is set in Rubik and has a `<label for>`; an input in error has `aria-invalid="true"` and `aria-describedby` pointing at its error tooltip (`role="alert"`).
- Toast container: `aria-live="polite"`; each toast `role="status"` (as today).
- Left-to-right fragments inside Hebrew (email addresses, phone numbers, the error code) are wrapped in `<bdi dir="ltr">` or carry `dir="ltr"` (FR-034).

## 5. Test hooks

### 5.1 Existing hooks: kept on the element playing the same role (FR-041, SC-006)

| Hook | Element after 015 |
|---|---|
| `site-header` | the one header frame (today: each of the header variants) |
| `guest-header`, `guest-nav-home` / `-features` / `-security` / `-faq`, `signin-cta`, `signup-cta` | guest set, unchanged |
| `logo-slot` | the wrapper around the wordmark link in the signed-in set |
| `logo` | the wordmark link in the header (both sets) and in the signed-in drawer (where the deleted `Logo` carried it) |
| `appnav-dashboard`, `appnav-calendar`, `appnav-patients`, `appnav-treatment-types` | the header navigation links (with `aria-current="page"` when current) |
| `mobile-menu-button` | the menu button (both sets) |
| `mobile-nav-drawer` (+ `data-guest`), `mobile-nav-drawer-close` | the drawer dialog and its close button |
| `language-switcher` (`data-cy` and `data-testid`), `data-cy="language-switcher-chip-<locale>"`, `aria-pressed` on chips | header language switch |
| `drawer-language-switcher` (+ `-chip-<locale>`) | language switch of the guest drawer, unchanged |
| `language-switcher` on the signed-in drawer's language switch | kept as today: in the signed-in state the header's and the drawer's switches carry the same hook, as they do before 015 |
| `global-patient-search` | the search `<input>` itself (existing checks type into it); never a wrapper |
| `global-patient-search-result` | each result row, as today |
| `user-menu` | the menu panel (`role="menu"`), which is in the DOM only while the menu is open (an existing check asserts it does not exist after closing) |
| `user-avatar` | the avatar inside the menu's trigger button; its text stays the upper-case first letter of the email |
| `not-found-page`, `not-found-home-link` | not-found container and its link (now to the home page `/`, text from `system.notFound.home`) |
| `root-not-found` | root not-found `<main>` |
| `error-boundary`, `app-error-boundary` | containers of the two error screens |
| `error-boundary-retry` | the "try again" button on both error screens (English text stays "Try again") |
| `global-error-boundary` | last-resort error screen container |
| Auth form selectors used by existing specs (not hooks, kept all the same): input ids `email`, `password`, `clinicName`, `fullName`, `confirmPassword`; exactly one `button[type="submit"]` per form; the Google link `a[href="/api/auth/google"]` containing an `svg[aria-hidden="true"]` | the four auth pages |

### 5.2 New hooks

| Hook | Element |
|---|---|
| `appnav-reminders`, `appnav-receipts` | the two new header links |
| `app-header-items` | root of the signed-in set (inside `site-header`) |
| `header-bell` | the bell button |
| `drawernav-dashboard` … `drawernav-receipts` (six) | drawer links of the signed-in set |
| `drawer-account-email`, `drawer-signout` | drawer bottom |
| `auth-card` | the card on each auth page |
| `auth-form-error` | the form error's tooltip, above the form (where the page has one) |
| `coming-soon-page` (+ `data-feature="reminders|receipts"`), `coming-soon-badge`, `coming-soon-back` | "coming soon" pages |
| `error-reference` | the error code, shown alone without a label, when a digest exists |
| `toast-container`, `toast` (+ `data-kind="success|error|info"`), `toast-dismiss` | toasts |
| `route-loading-spinner` | the page loading spinner |

## 6. Behavioural contract

1. **Nothing changes behaviour** (FR-006): every form submits the same data to the same endpoint, shows the same messages from the same keys and redirects the same way; the search, the language switch and the user menu make the same calls. The diff contains no change under `apps/api`, `packages/db` or `packages/shared`. The only changes are the ones FR-006 lists: the two navigation items and their pages; a signed-in user who opens the homepage is sent to the dashboard (FR-044); the not-found link goes to the home page; the links between the auth pages keep the language; the signed-in drawer gains the email and sign-out and loses its "open the dashboard" button; auth errors are tooltips (FR-026).
2. **Header height**: `getBoundingClientRect().height` of `site-header` is 78 on every route, in every session state, at every width (SC-009).
3a. **Control edges**: resting edges follow the approved mockup and may be fainter than 3:1 (owner's decision D5, FR-037): no edge on the search field and the language switch track, 1px inset `pc-line` on the secondary button, `pc-field` on text fields and the Google button; every such control has a visible label, icon or text, and its focus indicator is at least 3:1.
3. **No sideways scrolling**: `document.documentElement.scrollWidth <= window.innerWidth` on every 015 screen at 360, 768, 1024, 1280, 1440 and 1920px in both languages (SC-004, SC-011).
4. **Heartwood pages**: at 1280×720 and 1440×900, `/dashboard` and `/calendar` have no page scrollbar that they did not have before 015; the calendar grid ends at the bottom of the window (US2-7).
5. **Auth pages**: at 1280×720 the whole card is inside the window under the header with no page scrollbar, in both languages, in every state; field and form errors are tooltips positioned above the field or form they refer to, never below (a field error above the input, on the label's row at the inline-end edge; the form error above the form; `role="alert"`, visible while the error stands, covering neither the next field nor the submit button) and the card's height is the same with and without them (SC-012, FR-026); below 1280×720 the page scrolls and nothing is cut off.
6. **"Coming soon" pages**: contain no figure, no date, no field, no table and no sample name (SC-014); their navigation item is current.
7. **System screens**: the not-found page offers one link, to the home page `/` in the page's language (`system.notFound.home`; a signed-in user arrives at the dashboard through the homepage redirect, FR-044); the root not-found page offers the same link, to `/`; each error screen offers "try again" (calls `reset`) and nothing else, and shows the error code alone, without a label, when there is one; `global-error.tsx` renders readable text and a working "try again" button with no stylesheet, no font and no message provider (FR-031).
8. **Toasts**: kinds `success`, `error`, `info`; bottom, inline-end side (full width on phones), above every other layer and not blocking clicks beside them, as today; auto-dismiss after 4s; dismiss button; exit takes 220ms; announced politely (FR-032).
9. **Motion**: with `prefers-reduced-motion: reduce`, the drawer, toasts and spinner do not animate (the spinner stays visible as a static ring) (FR-040).
10. **Design-system purity** (FR-008, Principle VII): no file of a 015 screen references a Heartwood class or variable (`bg-canvas`, `text-ink`, `border-line`, `terra`, `font-display`, `var(--ink)` …), a literal colour, or an inline style; the only exception is `global-error.tsx` (documented). `NavigationProgress` passes `var(--pc-teal)` to its library, a token.
11. **Wordmark single source** (SC-010, FR-020): the header (both sets), the drawer, the footer and the browser tab title (default title and template, decision D19) take the product name from `marketing.wordmark`; no file 015 creates or rebuilds hard-codes it.
12. **Homepage for signed-in users** (FR-044): a request for `/` or `/en` that carries the session cookie is redirected to `/dashboard` or `/en/dashboard` before the homepage is rendered; `/privacy` and `/terms` open for signed-in users; signed-out visitors see the homepage as before.
13. **Tab titles**: `/reminders` and `/receipts` take their title from `dashboard.nav.reminders` and `dashboard.nav.receipts` in the page's language (decision D16).
14. **Toasts have no screen in 015** (decision D12): there is no test-only toast page; the look is confirmed when a feature first shows a toast (SC-015).
