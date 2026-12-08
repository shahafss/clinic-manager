# Visual notes — 015-app-redesign (T062–T065)

All checks: the built-in browser on the owner's dev server (`localhost:3000`), 2026-12-07.

## T062 — Width and direction walk

**Method.** For each page, an in-page check measured four things:

- **Sideways scroll:** `scrollWidth > innerWidth`.
- **Header height.**
- **Header overlaps:** pairs of visible header links, buttons or inputs whose boxes intersect.
- **Controls out of view:** header controls outside the viewport.

It also counted text lines (with `Range.getClientRects`) to spot wrapping. Screenshots were taken at each width. 200% zoom at 1440px was checked as a 720×450 CSS viewport. A blocked Rubik font was simulated by pointing `--font-rubik` at a font name that does not exist, so the fallback stack (`system-ui, sans-serif`) renders.

| Screens | Widths | Hebrew | English |
|---|---|---|---|
| Guest header, `/` | 360, 1024, 1920 | no sideways scroll, 78px, no overlap or wrap | same |
| `/login`, `/signup`, `/forgot-password`, `/reset-password` (signed out) | 360, 768, 1024, 1280, 1440, 1920 | no sideways scroll; the card is centred (at 360: inset 16px each side); RTL, text aligned to the start | same, LTR |
| Guest drawer | 360 | panel on the left (logical end, next to the menu button), plum overlay | panel on the right |
| Signed-in header, `/reminders`, `/receipts` | 360, 768, 1024, 1280, 1440, 1920 | 78px. Six `appnav-*` links visible at 1280 and above; at 1024 and below they move into the drawer and the menu button shows. No overlap, nothing out of view. | same |
| Signed-in drawer | 360 / 390 | panel on the left, six items, language switch, email, sign-out | panel on the right; the email reads LTR (`homepage-014@clinic.test`) |
| `/no-such-page` | 360, 768, 1280 | no sideways scroll, one h1, bands mirrored | same |
| `/test-throw` (in-app error) | 1024, 1280 | no sideways scroll, header intact | same |
| 200% zoom (720×450) | `/reminders`, `/no-such-page` | no sideways scroll, header 78px, no overlap | same |
| Rubik blocked | `/reminders` and `/login` at 1280 | readable; header 78px, no overlap; the auth card still fits (top 189, bottom 689 of 800) | same |

Two "wrap" hits were false positives: the avatar initial "H" and the "Open an account" button at 360px. The screenshots show both on one line; the first heuristic was replaced by a line count.

**Findings:** none.

## T063 — Keyboard and motion walk

| Area | Result |
|---|---|
| Signed-in header, Tab order | logo → six nav links → search → bell → language chips → user menu → page content. Logical in both directions. |
| Guest header + `/login`, Tab order | logo → four nav links → language chips → sign in → sign up → Google → email → password → submit → forgot → create account. Logical. |
| Ring | 2px teal `outline` on white, `pc-ground` and `pc-ice` (contrast in T064) |
| Text fields | one indicator: the outline is `none` and the inset teal edge shows (search and auth fields) |
| User menu | Enter opens it (`aria-expanded=true`), Tab moves into the items, each item shows the ring, Escape closes it. **Same as before:** focus is not moved into the menu on open, and after Escape from inside the menu focus falls to `<body>`. The code at HEAD has no focus management either. |
| Drawer | `showModal()` takes focus into the dialog; Escape and the close button return focus to the menu button (checked in T046) |
| "Coming soon", error screens | the single action button takes the ring |
| Search results | no results for this test account's data, so rows could not be walked by keyboard. The row markup and handlers are unchanged apart from the classes (batch D review). |
| Reduced motion | The built-in browser cannot emulate `prefers-reduced-motion`, so this was checked in code. The drawer panel has `motion-reduce:animate-none`; the spinner has `animate-pc-spin motion-reduce:animate-none` and stays a static ring; the toast and the text link have `motion-reduce` variants; `styles/globals.css` forces 0.01ms transitions and animations under `reduce`, which also makes the progress bar's moves instant. |

**Findings.**
- **F-063-1:** the focus ring's top edge is cut off on the full-height header links. The links are `h-full self-stretch` (top 0, height 77px) and the header ring is `outline-offset: 3px`, so the ring's top edge lands above the viewport and its bottom edge sits on the header's bottom line. This affects the six `appnav-*` links (new in 015) and the guest `guest-nav-*` and `signin-cta` links, which were carried over from 014 with the same problem. The fix needs the owner's choice, because it touches the guest header that decision D18 keeps as 014 shipped it.
  - **Fix:** `AppHeader/AppNavLink.tsx` and `AppHeader/GuestHeader.tsx` (the `guest-nav-*` links and `signin-cta`) get `data-header-ring="inset"`; `styles/design-system/plum-crimson.css` gets the rule `[data-testid='site-header'] [data-header-ring='inset']:focus-visible { outline-offset: -3px; }` after the header ring rule. Its specificity (0,3,0) beats the header rule (0,2,0), so it wins whatever the import order of Tailwind and that file (owner's decision D21).
- **Pre-existing, unchanged:** the user menu does not move focus on open or return it after Escape. This is listed for the gate; it is not a 015 regression.

## T064 — Contrast and names audit

**Method.** axe-core could not be loaded into the page: loading it from a CDN was refused by the session's permission policy. So the coordinator ran an in-page script instead. For every visible element with its own text, it measured the colour contrast against the first opaque background behind it, using the WCAG formula. The threshold is 4.5:1, or 3:1 for large text (≥24px, or ≥18.66px bold). The script also listed every visible `button`, `a[href]` and `input` with no accessible name (aria-label, text, aria-labelledby, title or a `<label>`), and counted the `h1` and `main` elements. Elements that are `aria-hidden` and the Next.js dev overlay were skipped. The viewport was 1280×800, or 390×844 for the drawer.

| Screen | State | Hebrew | English |
|---|---|---|---|
| Header + user menu open (`/dashboard`) | signed in | 0 fails, 0 unnamed | 0 fails, 0 unnamed |
| Drawer, 390px (`/dashboard`) | signed in | 0 fails, 0 unnamed | — (same component, en checked signed out) |
| Guest header + drawer, 390px (`/`) | signed out | 0 fails (checked in en) | 0 fails, 0 unnamed |
| `/reminders` | signed in | 0 fails, 0 unnamed, 1 h1, 1 main | 0 fails, 0 unnamed, 1 h1, 1 main |
| `/receipts` | signed in | 0 / 0, 1 h1, 1 main | 0 / 0, 1 h1, 1 main |
| `/no-such-page` (not-found) | signed in | 0 / 0, 1 h1, 1 main | 0 / 0, 1 h1, 1 main |
| `/test-throw` (in-app error) | signed in | 0 / 0, 1 h1, 1 main | 0 / 0, 1 h1, 1 main |
| `/login` after an empty submit | signed out | 0 / 0; both fields `aria-invalid` with a valid `aria-describedby`; 2 `role="alert"` | 0 / 0 |
| `/signup` after an empty submit | signed out | 0 / 0; 4 fields invalid, all `aria-describedby` valid | 0 / 0 |
| `/forgot-password` after an empty submit | signed out | 0 / 0 | 0 fails |
| `/reset-password` (with and without a token) | signed out | 0 / 0 | 0 fails |

**Token checks (FR-037, D5).** Focus ring `--pc-teal` (#0c7c88), 2px outline:

| Ground | Contrast |
|---|---|
| white | 4.94:1 |
| `pc-ground` #f6f6f8 | 4.57:1 |
| `pc-ice` #e4f1f5 | 4.28:1 |
| `pc-teal-soft` #d9f0f2 (the active nav item) | 4.16:1 |

All of these are at least 3:1. The error tooltip's white text on `pc-err` (#b3261e) is **6.54:1**, above the 4.5:1 it needs. Every control edge that is below 3:1 (field borders, the quiet button borders) carries a visible label, icon or text, per D5.

**Findings.**
- **F-064-1 (minor, pre-existing, same at HEAD):** the drawer `<dialog>` takes the opener's name: `aria-label={tHeader('mobile.openMenu')}` ("Open menu" / "פתח תפריט") in `MobileNavDrawer.tsx:77`. A screen reader announces the open dialog as "Open menu". It is a naming fix, not a contrast one, and needs no design choice. See T065a.
  - **Fix:** `AppHeader/MobileNavDrawer.tsx`: the dialog's `aria-label` now uses the new key `header.mobile.dialogLabel` (he `תפריט`, en `Menu`) in both message files; the menu button keeps `mobile.openMenu`.
- **Note (pre-existing, out of scope):** the four auth pages, not-found and the error screens have no page title of their own, so the tab shows only the wordmark. The auth pages had no `metadata` at HEAD either. This is listed as a follow-up for the gate.
- **Note:** the Hebrew pages show the English zod default messages ("Invalid email", "String must contain at least 1 character"). This is pre-existing (packages/shared) and already on the gate's follow-up list.
