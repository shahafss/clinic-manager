# Quickstart: App Redesign Foundation (015)

How to see and check the feature locally. Test commands are listed for reference only: **ask the owner before writing or running any test**, and run only the minimum needed. **Never run `pnpm db:seed`** (it wipes every table).

## 1. Run

The owner's dev servers normally run already (web on 3000, API on 4000); do not stop or restart them. If they are not running:

```bash
pnpm turbo run dev
```

| Screen | Hebrew | English |
|---|---|---|
| Homepage (guest header; signed in, the address lands on the dashboard, FR-044) | http://localhost:3000/ | http://localhost:3000/en |
| Legal pages (guest header signed out, signed-in header signed in) | http://localhost:3000/privacy, `/terms` | same under `/en` |
| Sign in / sign up / forgot / reset | http://localhost:3000/login, `/signup`, `/forgot-password`, `/reset-password?token=x` | same under `/en` |
| App pages under the new header | `/dashboard`, `/calendar`, `/patients`, `/treatment-types` | same under `/en` |
| "Coming soon" pages | http://localhost:3000/reminders, http://localhost:3000/receipts | same under `/en` |
| Not-found | http://localhost:3000/no-such-page | http://localhost:3000/en/no-such-page |
| Root not-found (no locale) | the address task T058 reports (unknown first segments such as `/xx/yy` go to the localized page) | |
| In-app error screen | http://localhost:3000/test-throw (development only) | http://localhost:3000/en/test-throw |

Sign in with a local test account (see "Local test accounts" in `.env.example`).

## 2. Compare with the approved mockup

Open `apps/web/.impeccable/mocks/round5/app-mockups.html` directly in a browser. The dark bar at the top, the dashed note strips and the captions are mockup tooling.

| Check | Mockup screen | Live |
|---|---|---|
| Header, signed in and guest (1440px) | "מסגרת" (frame) | any app page; `/` signed out |
| Building blocks and their states | "רכיבים" (kit) | auth pages, header |
| Auth card, layout A | "כניסה" (auth) | `/login`, `/signup`, `/forgot-password`, `/reset-password` |
| "Coming soon" page | "בקרוב" (soon) | `/reminders`, `/receipts` |
| Not-found and error (not-found: one link, to the home page, decision D2; error: "try again" only, decision D3, and the error code without a label, decision D9) | "שגיאות" (err) | `/no-such-page`, `/test-throw` |
| Phone header, drawer, auth, "coming soon", error | "טלפון" (phone) | same pages at 390px |
| Toast | "טלפון" (phone) and "רכיבים" (kit) | no screen in 015 (decision D12); confirmed when a feature first shows one |

Where the spec and the mockup disagree, the spec wins (for example: existing wording stays, the avatar shows the first letter of the email, no control is added to the phone header, auth errors are tooltips above the field or form).

## 3. Manual checks (coordinator during Phase C, owner at the Phase D gate)

1. **Header height (SC-009)**: on `/` and `/login` signed out, on `/dashboard`, `/calendar`, `/patients`, `/treatment-types`, `/reminders`, `/receipts` signed in, and on `/privacy` in both states, the header is 78px (`document.querySelector('[data-testid="site-header"]').getBoundingClientRect().height`) and the content does not move when the session resolves (reload `/dashboard` with the network throttled).
2. **Navigation (SC-011)**: at 1280, 1440 and 1920px, Hebrew and English, all six links and every control are visible on one row that runs the full width of the window, with the wordmark and the end controls close to its edges; gaps are tighter between 1280 and 1439px; at 1279px and below the links are in the drawer; the row never wraps and nothing is clipped or shortened with "…". The current page is marked.
3. **Drawer**: at 390px and at 1100px open the menu: six links with icons, language switch, email, sign out; Escape, the backdrop and the close button close it and focus returns to the menu button. Signed in, opening `/` lands on `/dashboard`; `/privacy` still opens.
4. **Nothing changed behaviour (SC-003)** apart from the changes FR-006 lists: search for a patient and open a result; switch language; open the user menu, activate Profile, Settings (nothing happens, as before) and Sign out; sign in by password and by Google; sign up; ask for a reset link; set a new password; trigger a wrong-password error and a validation error; the links between the auth pages keep the language (`/en/login` → `/en/signup`).
5. **Heartwood pages (SC-008)**: `/calendar` at 1280×720 and 1440×900: the grid ends at the bottom of the window and the page has no scrollbar; `/dashboard` has no extra scrolling; open an appointment, a patient and the treatment-type dialog.
6. **Auth card (SC-012)**: at 1280×720 the whole card is visible without scrolling on all four pages, both languages, also with every error showing (errors are tooltips above the field or form, never below; the card's height is the same with no error, with a form error and with every field error); at 1280×600 the page scrolls and nothing is cut off.
7. **Widths (SC-004)**: 360, 768, 1024, 1440, 1920px, both languages, every 015 screen: `document.documentElement.scrollWidth <= innerWidth`.
8. **Keyboard (SC-005)**: Tab through the header, the menu, the drawer, each auth form, the "coming soon" pages and the error screens: every control is reached in a logical order and shows the teal ring.
9. **Contrast (SC-005)**: run the browser's accessibility audit (Lighthouse or axe DevTools) on each 015 screen in both languages: zero contrast failures.
10. **Reduced motion**: with "Reduce motion" on (macOS Accessibility → Display), the drawer appears without movement and the spinner is a static ring.
11. **200% zoom** at 1440px: header, auth pages and "coming soon" pages stay usable with no sideways scrolling.
12. **Old look gone (SC-002, SC-013)**: no beige ground, brown text, leaf mark, "Clinic Manager" name (the browser tab title included) or serif type on any 015 screen.
13. **Hooks (SC-006)**: every hook in contracts/ui-contract.md §5.1 is found in the DOM on its screen.
14. **Rename (SC-010)**: temporarily change `marketing.wordmark` in `messages/he.json`: the header (both sets), the drawer, the footer and the browser tab title change together; revert.
15. **Speed (SC-007)**: the median Largest Contentful Paint of `/login`, `/dashboard` (signed in) and `/` (signed out) is not more than 10% above the baseline recorded before implementation (`baseline-performance.md`, tasks T002 and T073).
16. **The header never switches sets (FR-024)**: reload each page with the network throttled. On `/` and the four auth pages the guest items are there from the first paint. On every other page (`/dashboard`, `/privacy`, `/reminders`, `/no-such-page`) only the wordmark show until the session is known, then the proper set; the guest items never flash before the signed-in ones or the other way round.
17. **Homepage and not-found (FR-044, FR-031)**: signed in, `/` lands on `/dashboard` and `/en` on `/en/dashboard`; `/privacy` and `/terms` open. The not-found page has one link, to the home page. The error screen shows the error code alone, with no label.
18. **Tab titles**: `/reminders` and `/receipts` show the navigation word in the page's language, followed by the wordmark.

## 4. Gates (Definition of Done, constitution)

```bash
pnpm turbo run typecheck
```

```bash
pnpm --filter @clinic/utils test -- treatmentTint
```

```bash
pnpm --filter web test:e2e -- --spec cypress/e2e/app-redesign-foundation.cy.ts
```

```bash
pnpm turbo run build
```

The Jest and Cypress commands are run only after the owner agrees to the test work. **Fifteen of the 33 existing Cypress specs call `cy.resetDb()`, which wipes every table of the database the API uses (the same effect as `pnpm db:seed`): never run them against the development API on port 4000; use only a separate test stack the owner names.** The typecheck and the build are the gates that always run. The production build is required because it alone catches a client component importing the `@clinic/utils` root barrel.
