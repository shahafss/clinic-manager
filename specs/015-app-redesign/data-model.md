# Data Model: App Redesign Foundation (015)

**Feature**: `015-app-redesign` | **Date**: 2026-12-06

This feature has **no database, API or stored-data change** (FR-006). Its "entities" are the design language (tokens), the building blocks and their states, translation messages, two routes and a list of deletions. This document fixes their shape so the implementation, the review and the checks agree. Values come from the approved mockup (`apps/web/.impeccable/mocks/round5/src/app.css`); where the spec and the mockup disagree, the spec wins and the difference is listed in plan.md "Decisions for the owner".

---

## 1. Design tokens

Source file: `apps/web/src/styles/design-system/plum-crimson.css` (`:root`). Tailwind names: `apps/web/tailwind.config.ts`. Everything 014 defined stays as it is. Hex values are written in lower case, as 014 does.

### 1.1 Colours added (FR-010, FR-011)

| CSS variable | Value | Tailwind colour | Role |
|---|---|---|---|
| `--pc-ground` | `#f6f6f8` | `pc-ground` | page ground of the app's working pages; ground of the error screens |
| `--pc-fill` | `#f4f4f7` | `pc-fill` | soft fill: search field, language switch track, hover of menu items and icon buttons |
| `--pc-fill-2` | `#ececf1` | `pc-fill-2` | disabled button ground |
| `--pc-line` | `#dadce2` | `pc-line` | faint lines: the secondary button's edge, navigation hover underline, spinner track, disabled-field edge |
| `--pc-field` | `#8a8e98` | `pc-field` | the edge of text fields and of the Google button, as the mockup (owner's decision D5). The search field and the language switch track have no edge; the secondary button has a 1px inset `pc-line` edge. Resting edges are not held to 3:1 (FR-037); each such control is recognisable by its label, icon or text. |
| `--pc-nav` | `#4c4652` | `pc-nav` | idle navigation text, icon-button glyphs |
| `--pc-overlay` | `rgb(40 28 46 / 0.42)` | `pc-overlay` | drawer backdrop |
| `--pc-ok` / `--pc-ok-bg` | `#17694a` / `#ddf3e8` | `pc-ok`, `pc-ok-bg` | success |
| `--pc-warn` / `--pc-warn-bg` | `#7f4708` / `#fbebd2` ⚑ | `pc-warn`, `pc-warn-bg` | warning (token only in 015) |
| `--pc-err` / `--pc-err-bg` | `#b3261e` / `#fce8e6` | `pc-err`, `pc-err-bg` | error and destructive |
| `--pc-info` / `--pc-info-bg` | `#1b4b86` / `#ddeafb` ⚑ | `pc-info`, `pc-info-bg` | information |
| `--pc-soon-ink` | `#3f2e78` | `pc-soon-ink` | text of the "coming soon" badge on `pc-lavender` |
| `--pc-status-scheduled` | `#7b7f89` | `pc-status-scheduled` | appointment status (tokens only in 015) |
| `--pc-status-confirmed` | `#17694a` ⚑ | `pc-status-confirmed` | 〃 |
| `--pc-status-completed` | `#6b4a78` | `pc-status-completed` | 〃 |
| `--pc-status-cancelled` | `#b3261e` ⚑ | `pc-status-cancelled` | 〃 |
| `--pc-status-no-show` | `#a15c00` | `pc-status-no-show` | 〃 |
| `--pc-tint-5-bg` / `-fg` | `#fbe1ec` / `#8e1f4f` | `pc-tint-5-bg`, `pc-tint-5-fg` | treatment tint 5 |
| `--pc-tint-6-bg` / `-fg` | `#d9f0f2` / `#0a5560` | `pc-tint-6-bg`, `pc-tint-6-fg` | treatment tint 6 |
| `--pc-tint-7-bg` / `-fg` | `#fce4dc` / `#8a3319` | `pc-tint-7-bg`, `pc-tint-7-fg` | treatment tint 7 |
| `--pc-tint-8-bg` / `-fg` | `#eceef1` / `#3a4350` | `pc-tint-8-bg`, `pc-tint-8-fg` | treatment tint 8 (neutral; also the fallback) |

Kept from 014 and used by 015: `pc-plum` (headings, avatar ground), `pc-body`, `pc-quiet`, `pc-hair` (header hairline, dividers), `pc-teal` (action colour, focus ring, current-page underline, spinner), `pc-teal-ink` (action hover, link text, current navigation text), `pc-teal-soft` (selected ground), `pc-crimson` / `pc-crimson-hover` (auth primary button, guest call to action, the bell's dot), `pc-ice` and the four band colours (pastel band only), `pc-lavender` (the "coming soon" badge).

**Roles (FR-010)**: headings `pc-plum`; text `pc-body`; secondary text `pc-quiet`; working surfaces white on `pc-ground`; **action colour = teal** (`pc-teal` ground with white text, hover `pc-teal-ink`; links and selected text `pc-teal-ink`; selected ground `pc-teal-soft`). Crimson inside the product is the primary button of the four auth pages only, plus the bell's dot. There is no "accent" alias.

**Meaning colours are never the only signal (FR-011)**: every message and toast carries an icon and text; the current navigation item carries weight 600 and `aria-current`; a field in error carries its error text and `aria-invalid`.

**Decision D1 (owner, 2026-12-07)**: the values marked ⚑ are the approved mockup's and are kept, although warning = tint 4, information = tint 2, status "confirmed" = success, "cancelled" = error, tint 6's ground = `pc-teal-soft` and "no-show" is near warning. They are told apart by form: a message has an icon and text, a status is a dot with a label, a tint is a block's ground (FR-011).

### 1.2 Shadows, radii, motion

| CSS variable | Value | Tailwind | Used by |
|---|---|---|---|
| `--pc-shadow-pop` | `0 0 0 1px rgb(17 24 39 / 0.06), 0 4px 10px rgb(17 24 39 / 0.06), 0 18px 40px -16px rgb(17 24 39 / 0.28)` | `shadow-pc-pop` | user menu, search results, toast |
| `--pc-shadow-chip` | `0 1px 2px rgb(17 24 39 / 0.12)` | `shadow-pc-chip` | active chip of the language switch |
| (014) `--pc-shadow-surface` | unchanged | `shadow-pc-surface` | auth card |
| (014) `--pc-ease` | unchanged | `ease-pc` (new name in `transitionTimingFunction`) | every 015 transition |
| (014) `--pc-header-h` | `78px` | used as `h-[var(--pc-header-h)]` | the header frame; **the single source of the header height** |

Tailwind `borderRadius` additions (literal px, no variable): `pc-sm` 6px, `pc-md` 8px, `pc-lg` 10px, `pc-xl` 12px, `pc-2xl` 14px.

Tailwind keyframes and animations added:

| Name | What it does | Duration |
|---|---|---|
| `pc-spin` | full turn, linear, infinite | 0.8s |
| `pc-drawer-in-right` / `pc-drawer-in-left` | slide in 24px from that side with fade; the drawer picks one with `ltr:` / `rtl:` variants | 240ms `ease-pc` |
| `pc-toast-in` | fade in with an 8px rise | 180ms `ease-pc` |
| `pc-toast-out` | fade out with an 8px drop | 220ms `ease-pc` (matches the provider's 220ms removal delay) |

Every use is paired with `motion-reduce:animate-none` (FR-040).

### 1.3 Legacy variable kept as an alias

`apps/web/src/styles/tokens.css`: `--header-height: var(--pc-header-h);` (was `4rem`). `--page-height: calc(100dvh - var(--header-height))` keeps its formula. Deleted with the calendar feature, the last reader.

### 1.4 The scope class

`plum-crimson.css` adds:

```css
.pc-ui {
  font-family: var(--font-rubik), system-ui, sans-serif;
  color: var(--pc-body);
}
.pc-ui:focus-visible,
.pc-ui :focus-visible {
  outline: 2px solid var(--pc-teal);
  outline-offset: 2px;
}
```

plus three rules in the same scope: `.pc-ui input, .pc-ui textarea, .pc-ui select { font-family: inherit; }` (Preflight is off, and inputs do not inherit the typeface: without it field text would not be Rubik, FR-014); `.pc-ui input:focus-visible, .pc-ui textarea:focus-visible, .pc-ui select:focus-visible { outline: none; }` after the ring rule (a text field's focus indicator is its 2px inset teal edge, so it never shows two); and a rule that keeps browser autofill readable (text colour `--pc-body`, white field ground). Inside the site header and its drawers the ring offset is 3px for both sets: 014's header focus rule is widened to `[data-testid='site-header'] :focus-visible`, placed after the `.pc-ui` rule (FR-018: one focus style for the two sets; decision D14). The class sits on: the root of the signed-in item set and the drawer's panel in both variants (not on the shared frame), the toast container, the auth band, every system screen, the "coming soon" pages and the page loading spinner.

### 1.5 Sizes (FR-015)

Written as bracket px values inside the blocks (014's convention), because the Tailwind scale names (`text-sm`, `p-4`, `rounded-md`, `shadow-md`) are Heartwood values. The fixed sizes:

| Thing | Desktop | Phone (below `sm`, 640px) |
|---|---|---|
| Header | 78px | 78px |
| Button md / lg | 40px / 46px, radius 8px, text 14.5px / 15.5px weight 500, side padding 16px | 44px / 46px |
| Icon button | 40×40px, radius 8px | 44×44px |
| Text field | 40px, radius 8px, text 14.5px, side padding 12px | 44px, text 16px (stops iOS zoom on focus) |
| Field label / help text / error tooltip text | 13.5px weight 500 / 13px / 12.5px | same |
| Google button | 44px, radius 8px | 44px |
| Card (auth) | 420px wide, radius 14px, padding 32/32/28px, gap 16px; the height is the same with and without errors (errors are tooltips, §3.4a) and the card fits 1280×720 in every state; a fixed 32px band between the subtitle and the form area holds the form-error tooltip, so it never covers the subtitle, and the form area has 4px top padding so a first field's error tooltip never reaches it (owner, 2026-12-07, option A) | full width, padding 24/20/22px |
| Menu and results panel | radius 10px, padding 6px, item 38px, item radius 7px, text 14px | not shown below 900px (header) |
| Toast | 340px wide, radius 10px, padding 12/14px, icon tile 26px radius 7px; container 24px from the corner as today, above everything (`z-index` 9999 as today) | full width with 16px margins |
| Avatar | 38px circle | 38px |
| Navigation link | fills the header's inner height (77px above the hairline), text 15px weight 500 (600 current), gap 16px from 1280px and 24px from 1440px, 2px bottom border | drawer row 48px, text 16px, radius 9px |
| Centred message | max width 520px, h1 32px, text 16.5px/1.65 | h1 26px, text 15.5px |
| Headings on working pages | h1 26px weight 700, h2 16px weight 600 | h1 22px |

---

## 2. The treatment-tint rule (FR-012)

How any treatment-type colour is shown: a soft tint as background with dark text of the same hue.

1. **A swatch colour** (one of the eight picker colours) is shown with its fixed pair `--pc-tint-N-bg` / `--pc-tint-N-fg`. The eight swatch colours, i.e. what the picker saves, are the `-fg` values:

   | N | Saved colour (`-fg`) | Background (`-bg`) | Contrast |
   |---|---|---|---|
   | 1 | `#0c5a4b` | `#d9f2e9` | 6.9 |
   | 2 | `#1b4b86` | `#ddeafb` | 7.2 |
   | 3 | `#4a2f9e` | `#e8e1fb` | 7.6 |
   | 4 | `#7f4708` | `#fbebd2` | 6.4 |
   | 5 | `#8e1f4f` | `#fbe1ec` | 6.95 |
   | 6 | `#0a5560` | `#d9f0f2` | 7.13 |
   | 7 | `#8a3319` | `#fce4dc` | 6.72 |
   | 8 | `#3a4350` | `#eceef1` | 8.61 |

2. **Any other colour `C`** (colours saved before the redesign, or typed as a code): background = 16% `C` + 84% white; text = 38% `C` + 62% `#1d1420`, mixed per sRGB channel. Over the whole sRGB cube the text-to-background contrast is never below 5.0:1 (worst case `#ffffff`: 5.03).
3. **Empty or invalid value**: the neutral pair (tint 8).

Function (pure, `packages/utils/src/treatment-type/treatmentTint.ts`, exported through the existing `@clinic/utils/treatment-type` subpath):

```ts
export interface TreatmentTint {
  readonly background: string; // '#rrggbb'
  readonly foreground: string; // '#rrggbb'
}
export function treatmentTint(colorHex: string): TreatmentTint;
```

It accepts `#rgb` and `#rrggbb` in any letter case. The fixed pairs are a constant in the same module with the same hex values as the CSS variables (one comment in each file names the other). 015 has no screen that calls it; the calendar and the treatment-types features are its first users. Which eight colours the picker offers and whether the saved value is the `-fg` colour is confirmed in the treatment-types feature; 015 only fixes the display rule.

---

## 3. Building blocks

All in `apps/web/src/components/ui/<Name>/<Name>.tsx`, one component per file, Tailwind + `pc` tokens, no inline styles. States required by FR-017 are listed per block. "Focus" always means the `.pc-ui` ring (2px teal, offset 2px).

### 3.1 `Button` (`ui/Button/Button.tsx`) and `ButtonLink` (`ui/ButtonLink/ButtonLink.tsx`)

Shared class map: `ui/Button/buttonClasses.ts` exports `buttonClasses({ variant, size, fullWidth, iconOnly }): string` (plain function, no component).

| Prop | Values | Default |
|---|---|---|
| `variant` | `'primary'` (teal) \| `'crimson'` \| `'secondary'` \| `'quiet'` | `'primary'` |
| `size` | `'md'` \| `'lg'` | `'md'` |
| `fullWidth` | boolean | `false` |
| `iconOnly` | boolean (square; requires `aria-label`) | `false` |
| `loading` | boolean (Button only): shows the spinner before the label, sets `aria-busy` and `disabled` | `false` |
| rest | native `<button>` attributes (`type` defaults to `'button'`), `ref` | |

`ButtonLink` takes `href` and renders the locale-aware `Link` from `@/i18n/routing` with the same classes; no `loading`.

| State | primary | crimson | secondary | quiet |
|---|---|---|---|---|
| default | `pc-teal`, white text | `pc-crimson`, white text | white, `pc-plum` text, 1px inset `pc-line`, as the mockup (decision D5) | transparent, `pc-teal-ink` text |
| hover | `pc-teal-ink` | `pc-crimson-hover` | `pc-fill` | `pc-teal-soft` |
| pressed | as hover | as hover | `pc-fill-2` | as hover |
| focus | ring | ring | ring | ring |
| disabled | `pc-fill-2`, `pc-quiet` text, `cursor-not-allowed` | same | same | text `pc-quiet`, no ground |
| loading | spinner + label, not clickable, colours of default | same | spinner in `pc-teal` | n/a |

Icon-only buttons (bell, the signed-in drawer's close, toast dismiss) use `quiet` with `iconOnly`: glyph `pc-nav`, hover ground `pc-fill`. The header's menu button is not a `Button`: it keeps the 014 guest button's look for both sets (`HeaderMenuButton`), including its hairline edge (FR-009; resting edges are not held to 3:1, FR-037).

### 3.2 Text link (`ui/TextLink/textLinkClasses.ts`)

One exported class string: `pc-teal-ink`, weight 500, underline on hover, `pc-plum` when pressed, the ring on focus. It is a constant, not a component: the only text links on 015 screens are the links between the auth pages, and each page applies the class to the language-aware `Link` from `@/i18n/routing`, so the links keep the visitor's language (owner's decision D10, FR-006). A component is added by the first screen that needs one.

### 3.3 `TextField` (`ui/TextField/TextField.tsx`)

One labelled input. Props: `id`, `label`, `type` (`'text' | 'email' | 'password'`), `error?: string`, `help?: string`, plus native input attributes and `ref` (the forms pass react-hook-form's `register` result). `type="password"` is the password field; there is no show/hide control (the mockup draws none and the pages have none today).

Renders `<label for>`, then the `<input>` inside a `relative` wrapper that holds the input only (so the tooltip sits on the label's row), with `aria-invalid` when `error` is set and `aria-describedby` pointing at the help and error ids, then the help text (`pc-quiet`). The error is an `ErrorTooltip` (§3.4a, `placement="above-end"`): above the input, on the label's row at the inline-end edge, its pointer towards the input, never below the field. It takes no space in the layout, so the field's height is the same with and without an error (owner's decision D15, FR-026).

| State | Look |
|---|---|
| default | white, 1px inset `pc-field`, text in Rubik (`font-pc`) |
| hover | 1px inset `pc-plum` |
| focus | 2px inset `pc-teal` (no outer ring, see §1.4: the inset edge is the indicator, 4.94:1) |
| error | 2px inset `pc-err`, error text in an `ErrorTooltip` above the input |
| disabled | `pc-fill` ground, 1px inset `pc-line`, `pc-quiet` text |
| autofill | text stays `pc-body`, ground stays white |

### 3.4 `Card` (`ui/Card/Card.tsx`)

White surface, radius 14px, `shadow-pc-surface` (the look is fixed). Props: `children`, `as?: 'div' | 'section'`, `className` for width, padding and gap only, and rest attributes (such as `data-testid`). No interactive states.

### 3.4a `ErrorTooltip` (`ui/ErrorTooltip/ErrorTooltip.tsx`)

The error bubble of the auth forms (owner's decision D15). Props: `id`, `children`, `placement: 'above-start' | 'above-end'`, rest attributes (the bubble is at most the anchor's full width, so field errors stay on one line, owner, 2026-12-07, option A; a field bubble may cover the end of its own label while the error stands, owner, 2026-12-07, option 1) (always above its anchor, never below; owner, 2026-12-07). Absolutely positioned against its nearest `relative` ancestor, so it takes no space and an error never changes a card's height; `pc-err` ground with white text, 12.5px, radius 6px, `shadow-pc-pop`, the `alert` icon, a small pointer; `role="alert"`; visible for as long as the error stands; `pointer-events: none`. `TextField` renders it above its input, on the label's row at the inline-end edge (`aria-describedby` points at it); `AuthShell` renders it at the top of the form for a form error (`data-testid="auth-form-error"`). `InlineMessage` (§3.5) remains for messages that are part of a page's state (the reset page's invalid-link state).

### 3.5 `InlineMessage` (`ui/InlineMessage/InlineMessage.tsx`)

Props: `kind: 'error' | 'success' | 'info'`, `children`, `role?` (default `'alert'` for error, `'status'` otherwise). Ground and text from the kind's pair, an icon before the text (alert / check / info), radius 8px, padding 10/12px, text 14px. No interactive states.

### 3.6 `Spinner` (`ui/Spinner/Spinner.tsx`)

Props: `size: 'sm' | 'lg'` (15px in buttons, 32px for pages), `tone: 'onColor' | 'teal'`, `label?: string` (visually hidden text; without it the spinner is `aria-hidden`). `animate-pc-spin motion-reduce:animate-none`.

### 3.7 `Icon` (`ui/Icon/Icon.tsx`)

Props: `name`, `size?: number` (default 18), rest SVG attributes; always `aria-hidden="true"` and `focusable="false"`. Stroke icons, stroke width 1.8 by default (`stroke` prop), shapes copied from the mockup's icon set (`ICONS` in `build_round5.py`) under the mockup's own names: `home`, `cal`, `people`, `leaf`, `chat`, `receipt`, `search`, `bell`, `x`, `check`, `alert`, `info`, `user`, `gear`, `signout`; plus `menu`, copied from the glyph the guest header shows today (`features/dashboard/atoms/Icon.tsx`) so that header does not change. None of them implies a direction. The name union is derived from the map (`keyof typeof`), no cast.

### 3.8 `PastelBand` (`ui/PastelBand/PastelBand.tsx`)

Ice ground with the mockup's angled shapes behind its content. The shapes are the band's own: a constant in `ui/PastelBand/bandShapes.ts` holds, for each of `'auth' | 'soon' | 'notFound'`, a desktop set and a phone set of polygons (points and a `fill-pc-*` class) copied from the mockup; they are drawn as two stretched, decorative SVGs (`aria-hidden`), mirrored in English. 014's `AngledShapes` is not touched. Props: `shapes`, `children`, `as?: 'div' | 'main'`, `minHeight: 'page' | 'none'` (`'page'` = `min-h-[var(--page-height)]`). Content is centred (top-aligned on phones); padding 24px top and bottom and 40px at the sides from 640px, 28/16px below. The mockup's band has 48px top and bottom, which leaves 546px for the card at 1280×720; with 24px the room is 594px and the sign-up card (about 550 to 560px) fits (SC-012). `overflow-hidden` so shapes never cause sideways scrolling. Used only where FR-013 allows: auth pages, "coming soon" pages, the not-found page.

### 3.9 `CenteredMessage` (`ui/CenteredMessage/CenteredMessage.tsx`)

Props: `eyebrow?: ReactNode` (the "404" code or the badge), `icon?: ReactNode`, `title: string` (rendered as the page's `<h1>`), `children` (text), `actions?: ReactNode`, `footnote?: ReactNode` (the error code, shown alone without a label, decision D9). Max width 520px, centred text.

### 3.10 `ComingSoon` (`ui/ComingSoon/ComingSoon.tsx`) (FR-029)

The one "coming soon" block. Props: `icon: IconName`, `title: string`, `body: string`, `action?: ReactNode`. Renders the icon (teal, decorative), the badge (`pc-lavender` ground, `pc-soon-ink` text, 22px tall, radius 6px, text from `comingSoon.badge`), the title as `<h1>`, the text and the action. It shows no data, figures, fields, dates or sample content and takes no such props. The in-card row form of the placeholder (patient page sections, revenue tile) is added by the feature that first uses it, as a second layout of this same component.

### 3.11 Existing components restyled in place

Files, props, behaviour and hooks stay; only classes change (and the listed small edits).

| Component | Look after 015 | Other edits |
|---|---|---|
| `GlobalPatientSearch` | 40px, radius 8px, `pc-fill` ground with no edge at rest, as the mockup (D5, FR-037), `pc-quiet` placeholder, text in Rubik; when focused or open: white with 1.5px inset `pc-teal`; `flex: 0 1 230px`, min width 160px | icon from `ui/Icon`; the hook `global-patient-search` stays on the `<input>` |
| `GlobalPatientSearchResults` | panel = menu look (white, `shadow-pc-pop`, radius 10px, padding 6px); rows 8/10px padding, radius 7px, hover and keyboard-active ground `pc-fill`; secondary line `pc-quiet` 12.5px; phone numbers inside `<bdi dir="ltr">` | long names truncate with ellipsis |
| `UserMenu` | trigger = avatar; panel = menu look; email line `pc-quiet` 13px, truncated, `dir="ltr"`; items 38px with icon; divider `pc-hair`; sign-out item in `pc-err` | sign-out code moves to `useSignOut`; the hook `user-menu` stays on the panel, which exists only while open |
| `Avatar` | 38px circle (the trigger button around it keeps the `.pc-ui` ring), `pc-plum` ground, white text 13px weight 600; shows the first letter of the email as today | no longer calls `pickAvatarColorVariant` |
| `LanguageSwitcher` | tone `default`: track `pc-fill` radius 8px padding 3px with no edge, as the mockup (D5, FR-037), chips 13px `pc-quiet`, active chip white with `pc-plum` text, weight 500, `shadow-pc-chip`; tones `marketing` and `onPlum` unchanged | none |
| `NavigationProgress` | teal bar | passes `var(--pc-teal)` to the library; no literal colour in the file |
| `RouteLoadingSpinner` | `Spinner` (lg, teal) centred in `min-h-[var(--page-height)]`, no ground of its own | label from `common.loading` |
| `Toast`, `ToastProvider` | §1.5; icon tile in the kind's pair (success → ok, error → err, info → info); dismiss icon button | CSS Module deleted; `toast.dismiss` message |
| `MobileNavDrawer` | contracts/ui-contract.md §3 | `variant` and `email` props |
| `Wordmark` | unchanged | none |

---

## 4. Messages — `apps/web/messages/{he,en}.json`

Both files MUST have the same key set. Hebrew marked ✔ was approved in the mockup round; ✚ is new Hebrew that the owner approves at the Phase B gate; English marked ✎ is approved on the finished page (FR-035). No existing value changes.

### 4.1 Added

| Key | Hebrew | English |
|---|---|---|
| `dashboard.nav.reminders` | תזכורות ✔ | Reminders ✎ |
| `dashboard.nav.receipts` | קבלות ✔ | Receipts ✎ |
| `comingSoon.badge` | בקרוב ✔ | Coming soon ✎ |
| `comingSoon.back` | חזרה ללוח הבקרה ✔ | Back to dashboard ✎ |
| `comingSoon.reminders.title` | תזכורות בוואטסאפ ✔ | WhatsApp reminders ✎ |
| `comingSoon.reminders.body` | התכונה עדיין לא זמינה. ✔ | This feature is not available yet. ✎ (shortened by the owner's decision D7) |
| `comingSoon.receipts.title` | קבלות ✔ | Receipts ✎ |
| `comingSoon.receipts.body` | התכונה עדיין לא זמינה. ✔ | This feature is not available yet. ✎ |
| `system.notFound.code` | 404 | 404 |
| `system.notFound.title` | הדף לא נמצא ✔ | Page not found (today's text) |
| `system.notFound.body` | ייתכן שהקישור ישן או שהכתובת הוקלדה לא נכון. ✔ | The page you are looking for doesn't exist or has been moved. (today's text) |
| `system.notFound.home` | חזרה לדף הבית (the mockup's text; owner's decision D2) | Back to the home page ✎ |
| `system.error.title` | משהו השתבש ✔ | Something went wrong (today's text) |
| `system.error.body` | לא הצלחנו לטעון את הדף. הנתונים שלכם לא נפגעו. ✔ | An unexpected error occurred. Your data is safe — please try again. (today's text) |
| `system.error.retry` | נסו שוב ✔ | Try again (today's text; `error-boundary.cy.ts` reads it) |
| `toast.dismiss` | סגירה ✔ (the mockup's close label) | Dismiss notification (today's text) |
| `header.mobile.dialogLabel` | תפריט ✚ (added by T065a, 2026-12-08; owner approves at the Phase D gate) | Menu ✎ |

The exact existing English sentences on the system screens are copied from the current files by the implementer (T010), so "today's text" above is a statement of intent, not a rewrite. Both "coming soon" pages use the same short sentence and say nothing about what the feature will do (decision D7, FR-028). The not-found page has one link, to the home page `/` (decision D2); the error screens have "try again" only (decision D3). The error code is shown alone, so there is no message key for a label (decision D9). The approved Hebrew error sentence and the kept English one do not say the same thing ("we could not load the page" / "an unexpected error occurred"); both stay as approved and as today.

The texts of the last-resort `global-error.tsx` cannot come from the message files (no provider). They are a small constant in that file, both languages shown together, with the same Hebrew and English as `system.error.title`, `.body` and `.retry`.

### 4.2 Deleted

| Key | Why |
|---|---|
| `dashboard.brand` | the signed-in header uses `marketing.wordmark` (FR-020) |
| `header.cta.openDashboard` | the signed-in drawer's "open the dashboard" button is removed (its last user) |
| `header.searchPlaceholder` | unused today (the search reads its own key) |

Each deletion is preceded by a repository-wide search for the key (task).

### 4.3 Reused, unchanged

`marketing.wordmark` (also the product name in the browser tab title, decision D19), `header.guest.homeAria`, `header.nav.label`, `header.nav.labelMobile`, `header.mobile.{openMenu,closeMenu}`, `dashboard.nav.{dashboard,calendar,patients,treatmentTypes}`, `dashboard.bell`, `header.menu.{openMenu,profile,settings,signOut}` (the drawer's sign-out button reuses `header.menu.signOut`), every `auth.*` key, `common.loading`.

---

## 5. Routes and route configuration

| What | Change |
|---|---|
| `apps/web/src/lib/routes.ts` | `APP_ROUTE_SEGMENTS = ['dashboard', 'calendar', 'patients', 'treatment-types', 'reminders', 'receipts']` |
| `packages/utils/src/marketing/isGuestOnlyPath.ts`, `pickHeaderSet.ts` | NEW pure functions with Jest tests (T043a, T043d): `isGuestOnlyPath(pathname, guestPaths)` is true for `/` and every guest path and its sub-paths; `pickHeaderSet({ isGuestOnly, isAppRoute, isPending, hasUser })` returns `'guest'`, `'app'` or `'shared'` (decision D8, FR-024) |
| `apps/web/src/middleware-auth.ts` | one new rule beside the existing guest-path rule: the `refresh_token` cookie is present and the path without its language prefix is `/` → redirect to the dashboard, language prefix kept (`/` → `/dashboard`, `/en` → `/en/dashboard`). Legal pages and every other path are untouched (decision D2, FR-044) |
| `apps/web/src/app/[locale]/layout.tsx` | `generateMetadata` returns `title: { default: wordmark, template: '%s · ' + wordmark }` with `wordmark` from `marketing.wordmark` in the page's language (decision D19, FR-020); the layout reads no cookie and passes no sign-in prop to `AppHeader` (decision D8) |
| `apps/web/src/app/layout.tsx` | the literal "Clinic Manager" title and template are removed; the description stays |
| `apps/web/src/app/[locale]/(app)/reminders/page.tsx` | NEW thin Server Component: `generateMetadata` returns the title from `dashboard.nav.reminders` in the page's language; renders `<ComingSoonPageClient feature="reminders" />` |
| `apps/web/src/app/[locale]/(app)/receipts/page.tsx` | NEW thin Server Component: `generateMetadata` returns the title from `dashboard.nav.receipts`; renders `<ComingSoonPageClient feature="receipts" />` |
| `apps/web/src/features/coming-soon/ComingSoonPageClient.tsx` | NEW `'use client'`; prop `feature: 'reminders' \| 'receipts'`; a constant maps each feature to its icon (`chat` / `receipt`) and message keys; no data fetching |
| `apps/web/src/app/fonts.ts` | NEW: the `next/font` definitions moved out of `[locale]/layout.tsx` (Rubik, Manrope, Bricolage Grotesque, Hanken Grotesk; Newsreader dropped) |

`src/proxy.ts` and `src/i18n/*` need no edit. For the two new routes `src/middleware-auth.ts` needs no edit either: it reads `APP_ROUTE_SEGMENTS`; its one edit is the homepage rule above. No API route, no Server Action, no React Query key is added.

---

## 6. Deletions (FR-043)

| Deleted | Its last user, moved by 015 |
|---|---|
| `apps/web/src/components/Toast/Toast.module.css` | `Toast.tsx` |
| `apps/web/src/components/Logo/Logo.tsx` | signed-in branch of `MobileNavDrawer.tsx` |
| `packages/ui/` (whole package) and its references: `apps/web/package.json` (`@clinic/ui`), `apps/web/next.config.mjs` (`transpilePackages`), `packages/config/eslint.base.cjs` (the `ui` element at line 65 and the two `'ui'` entries in the `disallow` lists), the header comment of `packages/config/eslint.react.cjs`; then `pnpm install` | `MobileNavDrawer.tsx` (its only importer) |
| Newsreader (`--font-serif`) in the font definitions and on `<body>` | none (already unused) |
| Tailwind keyframes and animations `cm-drawer-in`, `cm-spin`, `cm-pulse-dot`, `cm-spin-slow` | drawer, spinner; the last two have no user |
| `tokens.css` variables read only by the deleted `Button.module.css`: `--color-button-*`, `--color-danger-bg*`, `--color-danger-fg`, `--color-focus`, `--color-surface-hover` | `packages/ui` Button (each one is searched for before deletion; one still referenced elsewhere stays) |
| Message keys of §4.2 | |

**Not deleted**: Manrope, Bricolage Grotesque, Hanken Grotesk; every Heartwood colour and the rest of `tokens.css`, `colors.css`, `typography.css`, `dashboard.css`; `features/dashboard/atoms/Icon.tsx`; `packages/utils` `pickAvatarColorVariant`; Tailwind `cm-rise`, `cm-fade`, `cm-pulse`, `cm-shimmer`.

---

## 7. Screen inventory → files

| Group | Screen | Files |
|---|---|---|
| A | Header frame, guest set, signed-in set | `components/AppHeader/AppHeader.tsx`, `GuestHeader.tsx` (uses shared brand and menu button; look unchanged), NEW `AppHeaderItems.tsx`, NEW `HeaderBrand.tsx`, NEW `HeaderMenuButton.tsx`, NEW `AppNavLink.tsx`, NEW `appNavItems.ts` (the six items: segment, href, message key, icon; no function); `lib/routes.ts` (`isGuestOnlyPath`) and `middleware-auth.ts` (homepage rule), §5 |
| A | Drawer | `components/AppHeader/MobileNavDrawer.tsx`, NEW `DrawerAppContent.tsx`, NEW `DrawerGuestContent.tsx` (014's guest content moved out unchanged) |
| A | Search, menu, avatar, language switch | their existing files (§3.11); NEW `features/auth/api/useSignOut.ts` |
| A | Progress bar, loading spinner | `components/NavigationProgress/NavigationProgress.tsx`, `components/RouteLoadingSpinner/RouteLoadingSpinner.tsx` |
| B | Auth pages | `app/[locale]/(auth)/{login,signup,forgot-password,reset-password}/page.tsx`, NEW `features/auth/components/AuthShell.tsx`, NEW `features/auth/components/ResetPasswordContent.tsx`, NEW `features/auth/lib/resetPasswordForm.ts`; links between the pages are the language-aware `Link` from `@/i18n/routing` with `textLinkClasses` (decision D10); field and form errors are `ErrorTooltip`s (§3.4a); the Google link and the "or" line exist on the sign-in page only and stay as markup in that page (44px, 1px inset `pc-field`, existing `GoogleIcon`; divider line `pc-hair`, text `pc-quiet` 13px from the existing `auth.login.or`) |
| C | System screens | `app/[locale]/not-found.tsx`, `app/[locale]/error.tsx`, `app/[locale]/(app)/error.tsx`, `app/not-found.tsx`, `app/global-error.tsx` |
| D | "Coming soon" pages | §5 |
| E | Toasts | `components/Toast/Toast.tsx`, `ToastProvider.tsx`; no test page (decision D12): the look is confirmed when a feature first shows a toast |
| F | Building blocks | §3 |
| — | Heartwood pages under the 78px header | `styles/tokens.css` (one line), `features/dashboard/DashboardPageClient.tsx` and `app/[locale]/(app)/dashboard/loading.tsx` (one class each) |
