# Visual notes (014)

## Checks

Batch F measurements were taken with headless Chromium (Playwright) against a production `next build` / `next start` of a copy of `apps/web` kept in the session scratchpad (port 3107, stopped afterwards; the owner's dev server on port 3000 was not touched).

### T049 English length
- Measured `/en` and `/` at 360, 768 and 1440px after scrolling the whole page: no horizontal page scroll, no clipped or overflowing text in nav, buttons or cards; no button or link label wraps at 360px (header "Open an account" button is 146px wide, unchanged). The hero image container clips by design at 360px in both languages.
- Only finding: at 1280-1440px the English headline wrapped to three lines ("We handle the rest." is about 2px wider than the 480px column). Shortened `marketing.hero.titleLine2` to "We do the rest." (and the same phrase in `marketing.meta.ogTitle`); the headline is now two lines at 360, 768, 1280 and 1440px, type size unchanged.
- Copy list for the owner: `specs/014-homepage-redesign/english-copy-for-approval.md`.

### T050 Mirror on `/en` (no code change needed)
- Hero (1280 and 1440px): text on the left, calendar on the right (end side); in Hebrew the reverse.
- Record band: screen on the left, text on the right; reminders band: screen on the right, text on the left (Hebrew: reverse).
- `AngledShapes` lean: hero lavender polygon sits on the right in English (left in Hebrew); record shape left, reminders shape right (Hebrew: right, left).
- Entrance: record band starts at translateX(-56px), so it enters from the left in English; reminders, capabilities and FAQ start at +56px; types and security at -56px. All headings and leads compute `text-align: start`.

### T051 Bidi on `/` (no code change needed)
- The server HTML renders each `<ltr>` fragment as `<bdi dir="ltr">`: SOAP, AI (capabilities title), Google, AI (FAQ question), four in total, no literal `<ltr>` left in the output. Scan of `he.json` (`marketing.*`, `header.guest.*`): the only Latin letters are inside `<ltr>`; the only digits are the durations "45/30/60 דקות", which read in order. Times, phone numbers and point codes exist only inside the images, not in text.

### T054 Signed-in header and untouched areas
- `git diff` of `AppHeader.tsx`: the signed-in `<header>` class string and every child of the signed-in branch are unchanged (the nav ternary is flattened to its authenticated branch, the guest nav and guest sign-in button are replaced by `GuestHeader`, and `isAuthenticated` on the drawer becomes the constant `true` for that branch). `(auth)` route bodies (`/login`, `/signup`, `/forgot-password`, `/reset-password`) and `features/auth` have no changes.
- `git diff --stat -- apps/api packages/db packages/shared` is NOT empty: the only change is `apps/api/src/appointments/appointment.service.ts`, an owner-requested fix to the recurring-series conflict check made in parallel with this batch. It is not part of 014. Nothing else under `apps/api`, and nothing in `packages/db` or `packages/shared`.

### T056 Rename check
- `grep -rn "קליניקה" apps/web/src` has no matches. In `apps/web/messages` the brand appears as `marketing.wordmark` (he and en, both "קליניקה") and as `dashboard.brand` in `he.json` (the signed-in Heartwood header, out of scope for 014 and unchanged); all other matches in `he.json` are the ordinary Hebrew word for "clinic" in sentences, not the brand.
- Temporary change of the Hebrew `marketing.wordmark` to a marker value (done on the scratchpad copy; `apps/web/messages/he.json` was never edited): the header wordmark, the drawer wordmark, the footer wordmark, the copyright line, the home-link aria labels (3), `<title>` and `og:title` all changed. Reverting is therefore a no-op: `git diff` of `he.json` shows the wordmark as `"קליניקה"`, same as before.

### Rename scope (coordinator note, from batch F review)
SC-008's "one edit per language" covers the guest homepage only. The signed-in header uses `dashboard.brand` ("קליניקה" in he.json, "Clinic Manager" in en.json), which stays unchanged under SC-009/FR-037. So on `/en` a signed-in visitor sees "Clinic Manager" in the header and "קליניקה" in the footer/copyright. A full product rename also needs both `dashboard.brand` values edited. Owner to decide knowingly.
