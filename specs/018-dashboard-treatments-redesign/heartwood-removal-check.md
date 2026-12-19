# 018 — Heartwood removal check (T003 before, T053 after)

Method: one script on every route after it has loaded, Hebrew, at 1440×900 and 390×844: computed styles of `html` and `body`, the border colour of the first visible `input`, the ground and font of the page root (`main`, or `body` where the page has no `main`), the number of visible text elements whose computed font starts with Manrope, Bricolage Grotesque or Hanken Grotesk, the `cursor` of visible buttons, and the page's scroll width. Guest routes were read signed out (through `127.0.0.1`, which has its own cookies).

## Before (T003) — 2026-12-15, `b6b0dc6`, no 018 code

**Same on every route and both widths**:

| Element | Value |
|---|---|
| `html` font | `"", system-ui, -apple-system, "Segoe UI"…` (the Heartwood rule; falls back as research R21.1 says) |
| `html` colour / background | `rgb(47, 42, 35)` / `rgb(244, 237, 228)` |
| `body` font / colour / background | same font / `rgb(47, 42, 35)` / transparent |
| first visible input's border | `rgb(235, 225, 212)`, width 0px (the colour is never painted) |
| buttons' cursor | `pointer` on every enabled button; `not-allowed` on the one disabled button of `/patients` |
| scroll width | equals the window width (no sideways scrolling) |

**Page root and old typefaces**:

| Route | Root, ground | Root font | Elements in an old typeface, 1440 | 390 |
|---|---|---|---|---|
| `/` | `main`, transparent (bands set their own) | Rubik | 0 | 0 |
| `/login`, `/signup`, `/forgot-password` | `main`, `rgb(228, 241, 245)` | Rubik | 0 | 0 |
| `/dashboard` | `body`, transparent | Heartwood fallback | Bricolage 15, Hanken 186 | 15, 186 |
| `/calendar` | `body` (no `main`), transparent | fallback on `body`; the page's own wrapper sets Rubik | 0 | 0 |
| `/patients`, `/patients/new`, `/patients/c66f…` | `main`, `rgb(246, 246, 248)` | Rubik | 0 | 0 |
| `/treatment-types` | `body`, transparent | Heartwood fallback | Bricolage 18 | 4 |
| `/reminders`, `/receipts`, `/no-such-page` (404) | `main`, `rgb(228, 241, 245)` | Rubik | 0 | 0 |

## After (T053) — 2026-12-15, after batch I

**Code scan** (`apps/web/src`, `apps/web/tailwind.config.ts`): no Heartwood variable, `cm-` class, `tt-pop`, Manrope, Bricolage, Hanken or the word Heartwood. `apps/web/src/styles/` holds `globals.css`, `design-system/plum-crimson.css` and `vendor/fullcalendar.css`.

**Same on every route and both widths** (planned differences only):

| Element | Before | After |
|---|---|---|
| `html` colour / background | `rgb(47, 42, 35)` / `rgb(244, 237, 228)` | `rgb(59, 54, 64)` (`--pc-body`) / `rgb(246, 246, 248)` (`--pc-ground`) |
| `body` font | Heartwood fallback | Rubik (`html` itself has the browser's default; no text sits outside `body`) |
| first visible input's border | `rgb(235, 225, 212)`, 0px | `rgb(218, 220, 226)`, 0px (never painted) |
| buttons' cursor | `pointer`; `not-allowed` on the disabled button of `/patients` | the same |
| elements in an old typeface | only `/dashboard`, `/treatment-types` | 0 everywhere |
| scroll width | equals the window width | the same |

**Page roots**: the calendar, patients (list, new, one patient), reminders, receipts, 404 and the guest pages keep their ground and Rubik as in "Before"; `/dashboard` and `/treatment-types` now have `main` on `rgb(246, 246, 248)` in Rubik. Looked at: calendar (1440, 390), reminders, homepage (1440, 390), guest phone menu, login. No visible change.

Not measured again, because they share a layout with a measured page: `/receipts` and `/signup` at 1440, `/reminders`, 404, `/login` and the single patient page at 390, `/forgot-password`. Guest pages were read in English this time (through `g018.localhost`).
