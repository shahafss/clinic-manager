# Feature Specification: App Redesign Foundation — Plum & Crimson Header, Auth Pages and Shared Look

**Feature Branch**: `015-app-redesign`

**Created**: 2026-12-05

**Status**: Approved (owner, 2026-12-06). App mockup approved (owner, 2026-12-06). Ready for planning.

**Input**: User description: "Redesign the whole signed-in app and the auth pages to the Plum & Crimson style of the new homepage (feature 014). Work backwards from the homepage: the rest of the product must look like the same product as the homepage and like the product screens the homepage shows. The hero image shows how the calendar looks: build the real calendar to that example. The second section's image shows a patient page: build the real patient page to that example. It does not need to be 1:1 with the images. Redesign the entire app to the homepage and mockup style: colours, fonts, buttons, everything; the signed-in header as well; every menu and every page. Calmer than the marketing page: it is a work tool used all day. Hebrew RTL first with an English mirror, phone to wide desktop, keyboard use, WCAG AA contrast. Visual and UI redesign only: no API, database or behaviour change. Do not add features the mockup images show but the app lacks without the owner's decision. Existing test hooks stay stable."

## How the redesign is delivered

The owner decided (Clarifications, 2026-12-06) to redesign the app as a foundation feature followed by one feature per area, not as one large feature.

| Step | What it delivers | Where it is specified |
|---|---|---|
| Mockup round | One HTML file with switchable variants of every key app screen. The owner chooses; the approved file becomes the visual reference for every step below. | This document (User Story 1) |
| **015 Foundation** | The app's design language, the one header for guests and signed-in users, the phone drawer, auth pages, not-found and error screens, toasts, two "coming soon" pages, and the building blocks these screens use. | **This document** |
| Calendar feature | Calendar, appointment dialogs, month view. | Its own specification; decisions already taken are recorded below. |
| Patients feature | Patients list, new patient, patient page. | Its own specification; decisions recorded below. |
| Dashboard and treatment types feature | Dashboard, treatment-types page and dialog. | Its own specification; decisions recorded below. |
| AI assistant | Restyled after feature 013 is merged; drawn in the mockup round now. | Its own step later. |

Between these steps the app is in a mixed state on purpose: the new header sits above pages that still have the Heartwood look, as the guest header has sat above the Heartwood auth pages since 014. Each page moves as a whole in its own feature.

## Reference Material

- **Approved homepage (the look to work backwards from)**: `apps/web/.impeccable/mocks/round3/homepage-approved.html`, approved by the owner on 2026-12-02. It contains three drawn product screens and the small style kit they are drawn with (app frame, top bar, navigation, week grid, appointment blocks, patient record, boxes, chips, the four treatment tints).
- **Exported product screens** (in `apps/web/src/features/marketing/assets/`): `hero-calendar-week.png`, `hero-calendar-phone.png` (the calendar), `patient-record.png` (the patient page), `whatsapp-conversation.png` (style reference only; the app has no such screen).
- **The live homepage** (`/` and `/en`) and the guest header, as shipped by feature 014.
- **Palette and typeface**: the Plum & Crimson design system introduced by 014 (plum, crimson, teal, the pastel band colours, the four treatment tints, the Rubik typeface).
- **Product facts and brand commitments**: `apps/web/PRODUCT.md`. Decisions already taken: `specs/014-homepage-redesign/spec.md`.
- **Standing design preference (owner, 2026-12-01)**: conventional, polished SaaS at the level of Cliniko and Semble; no themed concepts; switchable variants in one HTML file; effects applied lightly.
- **Approved app mockup (owner, 2026-12-06)**: `apps/web/.impeccable/mocks/round5/app-mockups.html`, built by `build_round5.py` from `src/` in the same folder. It is the visual reference for 015 and for the area features: every screen at desktop width, and a phone version of every page under "טלפון". Approved choices: teal action colour, soft grey page ground with white surfaces, underline navigation, dashboard layout A, sign-in layout A, the patient page as drawn. The dark bar at the top, the dashed note strips and the captions are mockup tooling, not part of the design; where a screen has a switch for a layout or a proposal, the default when the file opens is the approved one. `app-mockups-v1.html` is the earlier version with the rejected variants, kept for the record only.

The drawn product screens are illustrations made for the homepage. They are small and Hebrew only. The real screens follow their look; they do not need to match the images one to one. Wherever this specification and an image or mockup disagree, this specification wins.

## Clarifications

### Session 2026-12-06

- Q: One large feature, or a shared foundation followed by a separate feature per area? → A: Foundation, then areas. 015 delivers the design language, the shared building blocks, the header, the auth pages and the error pages. The calendar, the patients pages, and the dashboard with treatment types each get their own feature afterwards.
- Q: A mockup round for the app screens before planning? → A: Yes, for all key screens: header and frame, building blocks, calendar, patient page, patients list, dashboard, a dialog and a form, auth page. One HTML file, switchable variants, conventional SaaS style. The owner chooses from the variants.
- Q: Final header height for the signed-in app and the auth pages? → A: 78px everywhere. In addition, all headers are one header: the same header with different items depending on whether the visitor is signed in, or one shared base from which the header types are made, whichever is cleaner.
- Q: When are the old Heartwood colours, legacy style files, CSS Modules and unused typefaces deleted? → A: Each is deleted in the feature that moves its last user.
- Q: Patient page: which of the things the image shows that need no new stored data are added? → A: All three: a side menu for the page's sections; the patient's age and next appointment; quick action buttons ("Summary", "Appointment") for the existing new-note and new-appointment flows. (Patients feature.)
- Q: The clinical data the image shows that the app does not store (acupuncture points per treatment, tongue and pulse findings, herbal prescriptions, treatment series) and the Receipts section: leave out or add? → A: Add them to the redesign without building their logic: each appears as a "coming soon" section in the new design, with no fields and no invented data. The mockup round draws them as well. Standing rule from the owner: everything shown is built; whatever feature does not exist yet gets a "coming soon" placeholder in the new design.
- Q: Calendar: which of the things the hero image shows are added? → A: A Month view is added. The appointment block is simplified to patient name and treatment, and it also shows the time range and the status dot when there is room, meaning the appointment lasts at least 30 minutes; for shorter appointments the time range and the dot are hidden. The week stays seven days. (Calendar feature.)
- Q: The calendar library: restyle only, or may it be replaced? → A: Restyle. If the look cannot be reached, stop and show the owner the gap; replacement only with the owner's approval. (Calendar feature.)
- Q: Does the AI assistant's screen belong in this redesign? → A: It is drawn in the mockup round now and restyled in its own step once feature 013 is merged to `dev`.
- Q: Dark mode? → A: Out of scope.
- Q: The notification bell and the user menu's "Profile" and "Settings" items do nothing today. Hide them or keep them? → A: Keep all three, restyled.
- Q: The dashboard's "Monthly revenue" tile shows invented figures behind a "Coming soon" badge. → A: Keep the tile and its "Coming soon" badge, with no figures: a designed empty state. (Dashboard feature.)
- Q: Treatment-type colours: what does the picker offer, and what happens to saved colours? → A: A new set of swatches in the Plum & Crimson palette, and any colour code is still accepted. Colours already saved are kept and displayed as a soft tint with dark text. No stored data changes. (Dashboard and treatment types feature; the tint rule itself is part of 015's design language.)
- Q: The name in the signed-in header? → A: The same wordmark and mark as the homepage, "קליניקה" in both languages, defined in one place.
- Q: Building blocks that appear on no 015 screen (dialog, table, switch, select and date fields, status badges, the patient page's side menu): when are they built? → A: Each is built together with the first screen that uses it, following the approved mockup. 015 builds only the blocks its own screens use. No separate review page.
- Q: The patient-record image shows "Reminders" and "Receipts" in the top navigation. Do they go into the real header? → A: Yes. Both are added to the signed-in navigation, and each opens a "coming soon" page.

### Session 2026-12-06 (mockup round)

- Q: Action colour inside the app: teal or crimson? → A: Teal. Crimson stays the main button on the sign-in pages, continuing the homepage's call to action.
- Q: Page ground of the app's working pages: white or soft grey? → A: Soft grey, with white cards and surfaces on it.
- Q: Signed-in navigation style: pills or underline? → A: Underline, as in the guest header.
- Q: Is the draft Hebrew wording in the mockup (the navigation labels "תזכורות" and "קבלות", the "coming soon" texts, the empty-state lines) approved? → A: Yes.
- Q: Are phone mockups of the header, calendar and patient page enough? → A: No. The mockup round draws a phone version of every page (header and drawer, calendar in all its views, appointment dialogs, patients list, new patient, patient page, dashboard, treatment types and its dialog, sign-in, "coming soon", not-found and error screens, AI assistant).
- Q: Dashboard layout A or B, sign-in layout A or B, and the patient page as drawn? → A: Approved as drawn, with layout A for both: the dashboard shows today's appointments on top, the sign-in page is a centred card on the ice band, and the patient page is one long page whose side menu jumps to its sections.
- Q: Are the phone mockups approved? → A: Yes, as drawn: the header is 78px on phones too; the calendar has one view switch (Day, 3 days, List, Month); new appointment and treatment-type editing open full-screen with Save at the top; appointment details open as a bottom sheet; the patients list shows rows with name and phone; on the patient page the side menu becomes a scrolling row of tabs and Edit / Delete move into a "more" button; the calendar has a floating new-appointment button. No patient search or notification bell is added to the phone header.
- Q: Is the mockup approved as the reference? → A: Yes (owner, 2026-12-06). Planning may start.

### Session 2026-12-07 (planning decisions)

Answers the owner gave to the decisions raised by planning (plan.md, D1 to D20). Where an answer changes a requirement, the requirement below is reworded.

- Q (D1): Several approved colours are the same as another (warning = treatment tint 4, information = tint 2, status "confirmed" = success, "cancelled" = error, tint 6's ground = the selected-item ground). Keep them? → A: Keep the approved values. They are told apart by icon, label or dot, not by hue (FR-011).
- Q (D2): Where does the not-found page's link go? → A: "Back to the home page". For a signed-in user the home page is the dashboard: a signed-in user who opens the marketing homepage is sent to the dashboard and never sees the homepage. The legal pages (privacy, terms) stay open to signed-in users (FR-006, FR-031, FR-044).
- Q (D3): Add a second link ("back to the dashboard") to the error screens? → A: No.
- Q (D4): What does the signed-in drawer hold? → A: The six links, the language switch, the account email and sign-out. Today's "open the dashboard" button and "close" caption are dropped (the close button stays).
- Q (D5): Control edges: the 3:1 edge or the mockup's fainter edges? → A: Exactly as the mockup draws them: no edge on the search field and the language switch, the faint edge on the secondary button, the field grey on text fields and the Google button (FR-037).
- Q (D6): Width of the signed-in header? → A: Full width, with the wordmark and the end controls close to the window's edges. If the items do not fit, margins and gaps shrink until everything fits and is fully shown; if they still do not fit, the header switches to the menu button and drawer. Nothing is ever cut off or shortened with "…" (FR-018, FR-021, SC-011).
- Q (D7): Text of the Reminders page? → A: Shortened to "the feature is not available yet"; no description of what it will do (FR-028).
- Q (D8): May the header show one set of items and then switch? → A: No, on any page. The homepage and the auth pages always show the guest items at once, because a signed-in user is sent away from them before they are served. On every other page what depends on the sign-in status stays hidden until the status is known, then the proper content is shown (FR-024).
- Q (D9): Label before the error code on the error screens? → A: No wording; only the code is shown.
- Q (D10): Should the links between the auth pages keep the visitor's language? → A: Yes, make them language-aware (FR-006).
- Q (D11): When is the unused `packages/ui` package removed? → A: With the header work; the install that refreshes the lockfile runs at a moment the owner agrees to.
- Q (D12): Add a test-only page that shows the toasts? → A: No. Toasts are restyled in 015 and confirmed when a feature first uses them (SC-015).
- Q (D13): Cypress? → A: Default: the test window becomes 1280px wide with the small spec edits; the specs run on a separate test stack (the CI pipeline has one; nothing local is started without asking).
- Q (D14): Focus ring in the header? → A: 3px offset in the header and both drawers, 2px on the other 015 screens.
- Q (D15): Must the auth card fit 1280×720 while errors show? → A: Yes, always. Errors are shown as tooltips positioned above the field or form they refer to, never below; an error never makes the card taller. The card's spacing is tightened if needed (FR-026, SC-012).
- Q (D16): Tab titles of the two new pages? → A: The navigation words, in the page's language.
- Q (D17): Superseded by D6.
- Q (D18): May the guest drawer change slightly? → A: Yes. Both drawers are one component with one design; animations are revisited later (FR-009).
- Q (D19): Browser tab title still ends in "Clinic Manager"? → A: Take the product name in the tab title from the wordmark in 015 (FR-020).
- Q (D20): Speed tolerance? → A: A page's median may be up to 10% above its baseline on development timings; anything larger is investigated (SC-007).

## Decisions recorded for the follow-up features

These were decided in the clarification session and belong to later features. They are recorded here so the mockup round draws them and the later specifications start from them. They are not built in 015.

**Calendar feature**

- The calendar follows the approved mockup, which follows the hero calendar image.
- A Month view is added next to Day and Week. This is new behaviour, the one exception to "visual only" in that feature.
- Appointment block: patient name and treatment; the time range and status dot are also shown when the appointment lasts at least 30 minutes.
- The week stays seven days. The phone's three-day columns and agenda list stay.
- The calendar library is restyled; replacement only with the owner's approval after seeing the gap.
- The image's floating "coming up next" and "WhatsApp reminder" cards are homepage decoration and are not added to the calendar.

**Patients feature**

- The patient page follows the approved mockup, which follows the patient-record image.
- Added: a side menu for the page's sections; age (from the stored date of birth) and next appointment (from stored appointments); quick action buttons for a new note and a new appointment.
- "Coming soon" sections in the new design, with no fields and no invented data: points used in the last treatment, tongue and pulse findings, herbal prescriptions, treatment series, receipts.
- All of today's content and actions stay: details, edit, delete with confirmation, documents, appointment history with filters, clinical notes.

**Dashboard and treatment types feature**

- The "Monthly revenue" tile keeps its place and "Coming soon" badge and shows no figures.
- The colour picker offers new swatches and still accepts any colour code; saved colours are kept.

**AI assistant**

- Drawn in the mockup round; restyled after 013 is merged.

## Screens and Components Moved to Plum & Crimson by 015

Required by the project constitution (v1.4.0, Principle VII). After 015 every item below is fully Plum & Crimson; none mixes the two systems.

**A. The header (every page)**

- One header for the whole site, 78px high. Guest items stay as 014 delivered them. Signed-in items: wordmark and mark; navigation to Dashboard, Calendar, Patients, Treatment types, Reminders and Receipts with a clear current-page state; patient search with its results list; notification bell; language switch; user avatar and menu (email, Profile, Settings, Sign out).
- Phone navigation drawer in its signed-in version (the guest version is already Plum & Crimson), and the menu button.
- The header shown while sign-in state is loading on an app page.
- The page-change progress bar and the page loading spinner.

**B. Auth pages**

- `/login`, `/signup`, `/forgot-password`, `/reset-password`: page ground, card, fields, primary button, Google sign-in button, validation, error and success messages, links between the pages.

**C. System screens**

- The not-found pages, and the error screens (page-level, app-level and the last-resort global one).

**D. New "coming soon" pages**

- Reminders and Receipts: one designed "coming soon" page each, reached from the signed-in navigation.

**E. Toast messages**

- Success, error and information toasts and their container.

**F. Building blocks used by A to E**

- Buttons (primary, secondary, quiet, icon-only) and text links; text field, password field, field label, help and error text; the search field with its results list; menu; avatar; the language switch; card; inline message (error, success, information); the "coming soon" placeholder; spinner and progress bar; the focus ring; the wordmark.

**Not moved by 015 (they stay fully Heartwood until their own feature)**: the calendar and appointment dialogs; the patients list, new-patient form and patient page; the dashboard; the treatment-types page and dialog. In 015 they change in one respect only: they fit under the 78px header.

**Already Plum & Crimson (from 014), unchanged**: the homepage, the legal pages, the guest header's items and its drawer, the footer.

## User Scenarios & Testing _(mandatory)_

### User Story 1 - The owner chooses the app's look from mockups (Priority: P1)

Before anything is built, the owner opens one HTML file showing every key screen of the app in the new look, switches between variants, and approves one. From then on that file is what "matches the design" means, for 015 and for the area features that follow.

**Why this priority**: The homepage images cover only the calendar and the patient page, at small size. The dashboard, forms, dialogs, tables, auth pages and the header have no visual reference. Without an approved reference, every later "does it match?" is a matter of opinion. Planning of 015 waits for this approval.

**Independent Test**: Open the mockup file, switch variants, and check each listed screen is present in Hebrew at desktop width and at phone width.

**Acceptance Scenarios**:

1. **Given** the mockup file, **When** the owner opens it, **Then** it shows, in the Plum & Crimson look and in Hebrew: the header (guest and signed-in) and page frame; the phone drawer; a sheet of building blocks in their states; the calendar (week, day, month, phone) with the appointment-block rule; an appointment dialog; the patient page with its side menu, age and next appointment, quick actions and existing sections; the patients list; a form; the dashboard with the revenue tile as "coming soon"; the treatment-types page and its dialog with the colour picker; an auth page; a not-found or error screen; a "coming soon" page; and the AI assistant panel.
2. **Given** the features that do not exist yet (points, tongue and pulse, herbal prescriptions, treatment series, receipts, reminders), **When** the owner looks at them in the mockup, **Then** each is drawn as its "coming soon" placeholder, which is what gets built, and also as a proposal of how the finished section could look, clearly labelled as not being built now.
3. **Given** variants of a screen, **When** the owner switches between them, **Then** the choice is made in the same file without opening another, and the variants are conventional, polished SaaS designs with no themed concepts.
4. **Given** the owner's choices and corrections, **When** they are applied, **Then** one approved file remains, it is named in this specification's Reference Material, and planning starts only after that.

---

### User Story 2 - One header for the whole product (Priority: P1)

A practitioner moves from the homepage to sign-in and into the app and sees one header throughout: the same wordmark and mark, the same height, the same style. Signed out it offers sign-in and "open an account"; signed in it offers the app's navigation, the patient search, the language switch and the account menu.

**Why this priority**: The header is on every page. Today the app's header (warm brown, a leaf mark, "Clinic Manager", 64px) and the guest header (Plum & Crimson, "קליניקה", 78px) are two different designs, and the page jumps by 14px between them.

**Independent Test**: Signed out and signed in, visit the homepage, an auth page and each app page in both languages, at desktop and phone width, and use every header control.

**Acceptance Scenarios**:

1. **Given** a signed-in practitioner on any page, **When** the page loads, **Then** the header shows the homepage's wordmark and mark, the navigation to Dashboard, Calendar, Patients, Treatment types, Reminders and Receipts with the current page clearly marked, the patient search, the notification bell, the language switch and the user menu, all in the Plum & Crimson look.
2. **Given** any two pages of the site, signed in or out, **When** the visitor moves between them, **Then** the header is 78px high on both and the content below does not shift because of the header.
3. **Given** the signed-in header, **When** the practitioner searches for a patient, switches language, opens the user menu, signs out, or activates the bell, Profile or Settings, **Then** each behaves exactly as before the redesign (the bell, Profile and Settings still do nothing more than today).
4. **Given** a phone, **When** the practitioner opens the menu, **Then** the drawer shows the six navigation items, the language switch and the account actions in the new look, with every text in the page's language.
5. **Given** a page that both signed-in and signed-out visitors can see, while sign-in state is still unknown, **When** it first appears, **Then** the header shows only what both sets share (the homepage and the auth pages show the guest items at once, FR-024), and it never shows the guest items and then the signed-in items, or the other way round, or the old look.
6. **Given** a signed-in user, **When** they open the marketing homepage, **Then** they arrive at the dashboard without seeing the homepage; the legal pages still open for them.
7. **Given** a page that still has the Heartwood look (calendar, patients, dashboard, treatment types), **When** it is shown under the new header, **Then** it works as before and fits the 78px header: no page scrolling appears where there was none, and the calendar's full-height grid still ends at the bottom of the window.

---

### User Story 3 - Sign-in, sign-up and password pages in the homepage's look (Priority: P1)

A visitor who activates "open an account" or "sign in" on the homepage arrives on a page that plainly belongs to the same site.

**Why this priority**: These pages sit directly between the new homepage and the app. Since 014 they show a Plum & Crimson header above a Heartwood body, two looks on one screen, and they are taller than the window because they were sized for a 64px header.

**Independent Test**: From the homepage go to sign-up, sign-in, forgot-password and reset-password in both languages; submit each with valid and invalid input.

**Acceptance Scenarios**:

1. **Given** a signed-out visitor, **When** they open any of the four pages, **Then** the page body is in the Plum & Crimson look, matches the approved mockup, and its whole card is visible under the header without scrolling at 1280×720 and larger.
2. **Given** any of the four forms, **When** it is submitted with invalid input, **Then** field errors and form errors appear in the new look, in the palette's error colour, as tooltips attached to what they refer to, and the card keeps its height.
3. **Given** valid input, **When** the visitor signs up, signs in (by password or Google), asks for a reset link or sets a new password, **Then** each flow behaves exactly as before, including lockout messages and returning to the page they came from.
4. **Given** a phone, **When** any of the four pages is opened, **Then** the form is fully usable with no sideways scrolling.

---

### User Story 4 - "Coming soon" for what does not exist yet (Priority: P2)

The practitioner sees Reminders and Receipts in the navigation, as the homepage promises them. Opening either shows an honest, designed "coming soon" page instead of nothing or a broken link.

**Why this priority**: The owner's rule for this redesign: everything shown is built, and whatever does not exist yet gets a "coming soon" placeholder in the new design. The same placeholder is reused later inside the patient page and on the dashboard.

**Independent Test**: Signed in, open Reminders and Receipts from the header and from the phone drawer in both languages; signed out, open their addresses directly.

**Acceptance Scenarios**:

1. **Given** a signed-in practitioner, **When** they activate "Reminders" or "Receipts", **Then** a page in the new look opens, says plainly that the feature is not available yet, marks its navigation item as current, and shows no data, figures, fields or sample content.
2. **Given** a signed-out visitor, **When** they open either address, **Then** they are sent to sign-in as for any other app page.
3. **Given** either page, **When** it is read in Hebrew and in English, **Then** every text is in the page's language and uses wording the owner approved.

---

### User Story 5 - Messages, missing pages and failures in the same look (Priority: P2)

When something is saved, missing or broken, what the practitioner sees still belongs to the product.

**Why this priority**: Seen less often, but a leftover old screen at the moment of failure undermines trust in a product that holds patient records.

**Independent Test**: Trigger a toast, open an address that does not exist in each language, and force an error on an app page.

**Acceptance Scenarios**:

1. **Given** an action that shows a toast (success, error, information), **When** it appears, **Then** it is in the new look, readable, announced to assistive technology as before, and dismissed as before.
2. **Given** an address that does not exist, in either language, **When** it is opened, **Then** the not-found page is in the new look and offers a way back.
3. **Given** an error on a page, **When** the error screen appears, **Then** it is in the new look and offers the same recovery actions as before; the last-resort global error screen stays readable even if styles fail to load.

---

### User Story 6 - Hebrew and English, phone to wide desktop, keyboard and contrast (Priority: P1)

Every screen 015 moves works right to left in Hebrew and mirrored in English, from a phone to a wide monitor, by keyboard, and with readable contrast.

**Why this priority**: Right-to-left is a first-class requirement of the product, practitioners use phones between treatments, and a pastel palette fails contrast easily (teal text on the ice ground needs the darker teal).

**Independent Test**: Walk every screen of groups A to E in both languages at five widths, once with the keyboard only, and run an accessibility audit on each.

**Acceptance Scenarios**:

1. **Given** any 015 screen in Hebrew, **When** it loads, **Then** layout, navigation order, icons that imply direction and text alignment are right to left; **Given** the same screen in English, **Then** it is the mirror.
2. **Given** any 015 screen at 360, 768, 1024, 1440 and 1920px wide, **When** it is used, **Then** there is no sideways page scrolling and every action stays reachable; where the six navigation items no longer fit beside the other header controls, the navigation folds into the drawer instead of overflowing or wrapping.
3. **Given** any 015 screen, **When** it is operated with the keyboard only, **Then** every control is reachable in a logical order and shows a visible focus ring, and the menu and the drawer take and return focus as before.
4. **Given** any text or control on a 015 screen, **When** its contrast is measured, **Then** it meets WCAG 2.1 AA.

---

### Edge Cases

- English navigation labels are longer than the Hebrew ones: six items plus search, bell, language switch and avatar must not overflow at laptop widths in either language.
- A very long email address in the user menu; a very long patient name in the search results.
- Left-to-right fragments inside Hebrew text (email addresses, phone numbers in search results) read in the correct order.
- A signed-in practitioner on a legal page sees the signed-in header above the 014 page, at the same height as the guest header. On the homepage they are sent to the dashboard (FR-044).
- Sign-in state takes long to load: the header does not jump when it resolves.
- The Rubik typeface fails to load: pages stay readable in a fallback typeface without layout breakage.
- 200% browser zoom on desktop: the header, the auth pages and the "coming soon" pages stay usable without sideways scrolling.
- Reduced-motion preference: the drawer, the menu, toasts and the progress bar do not animate beyond an instant change.
- An auth page on a short window (for example 1280×600) or with the on-screen keyboard open on a phone: the form scrolls, nothing is cut off, and the header stays reachable.
- Several toasts at once, and a toast with a long message.
- A toast or the user menu shown over a page that still has the Heartwood look: it is readable and clearly separate from the page.
- Password-manager and browser autofill colours in the auth fields do not make text unreadable.
- An error screen shown when the header itself cannot load.

## Requirements _(mandatory)_

### Functional Requirements

**Mockup round**

- **FR-001**: Before planning, a mockup round MUST produce one HTML file with switchable variants covering every screen named in User Story 1, scenario 1, in Hebrew, at desktop width and at phone width (a phone version of every page). The designs MUST be conventional, polished SaaS at the level of Cliniko and Semble, with no themed concepts and effects applied lightly.
- **FR-002**: The mockup MUST draw each not-yet-existing feature (points, tongue and pulse, herbal prescriptions, treatment series, receipts, reminders) as its "coming soon" placeholder and, separately and labelled as a proposal, as a finished section.
- **FR-003**: The mockup MUST apply the decisions recorded in this document: the 78px header with six signed-in navigation items; the Month view and the appointment-block rule; the patient page's side menu, age, next appointment and quick actions; the revenue tile without figures; the colour picker with new swatches and a custom colour.
- **FR-004**: The owner's approved file MUST be named in Reference Material and becomes the reference for 015 and for the area features. Planning of 015 MUST NOT start before that approval. Demo content in the mockup MUST be fictional.

**Scope and limits of 015**

- **FR-005**: Every screen and building block listed in groups A to F MUST be presented in the Plum & Crimson look in both languages, matching the approved mockup.
- **FR-006**: 015 MUST be a visual and interface redesign. Every action, flow, rule and message available before it MUST remain available and behave the same. The only additions are the two navigation items and their "coming soon" pages, and the changes the owner decided on 2026-12-07: a signed-in user who opens the marketing homepage is sent to the dashboard (FR-044); the not-found page's link leads to the home page; the links between the auth pages keep the visitor's language; the signed-in drawer gains the account email and sign-out and loses its "open the dashboard" button; and form errors on the auth pages are shown as tooltips (FR-026). No backend, database or stored-data change is made.
- **FR-007**: The pages not moved by 015 (calendar, patients, dashboard, treatment types) MUST keep their Heartwood look in full and MUST keep working under the 78px header.
- **FR-008**: No screen or component may mix the two design systems. When a screen moves, all of it moves, including its menus, messages, empty, loading and error states.
- **FR-009**: The homepage, the legal pages, the footer and the guest header's items delivered by 014 MUST keep their approved look. One exception (owner, 2026-12-07): the guest drawer shares its component and design with the signed-in drawer, so its backdrop and entrance may differ slightly from 014's.

**Design language**

- **FR-010**: The Plum & Crimson palette MUST be used in consistent roles: plum for headings, the body colour for text, white working surfaces with hairline borders, soft neutral fills, and one accent for the app (primary actions, the current navigation item, links, selected states). The accent and the role of crimson inside the app MUST be fixed by the approved mockup and then used the same way everywhere.
- **FR-011**: The palette MUST be extended with the colours a working app needs and 014 did not: success, warning, error / destructive and information, a colour for each appointment status (scheduled, confirmed, completed, cancelled, no-show), and the neutral surface and border colours of the drawn product screens. A meaning colour MUST never be the only signal: a message carries an icon and text, a status a dot with a label, a tint is the ground of a block. Colours are told apart by that form, not by hue alone; the approved values are kept although some repeat another colour (owner, 2026-12-07).
- **FR-012**: The design language MUST define how any treatment-type colour is displayed: a soft tint of the saved colour with dark text that meets AA contrast, for the new swatches and for any custom colour.
- **FR-013**: The app MUST be calmer than the homepage: working screens use white and neutral surfaces; the pastel band colours and angled shapes appear only as light accents where they do not compete with work content (for example auth pages, "coming soon" pages and empty states), never behind data; decorative gradients, blurs and scroll-entrance animations are not used in the app.
- **FR-014**: All text on 015's screens MUST be set in the Rubik typeface, in Hebrew and Latin.
- **FR-015**: Corner rounding, shadows, borders, spacing and control heights MUST follow the approved mockup and be consistent: the same kind of control looks the same wherever it appears.

**Building blocks**

- **FR-016**: 015 MUST build the building blocks its own screens use (group F), each once, and every 015 screen MUST use them. A block that appears on no 015 screen (dialog frame, table, switch, select and date fields, status badge, side menu and others) is NOT built in 015; its look is fixed by the approved mockup and it is built with the first screen that uses it.
- **FR-017**: Every interactive building block MUST have designed states: default, hover, keyboard focus, pressed, disabled, and loading and error where they apply.

**Header**

- **FR-018**: The site MUST have one header: the guest and signed-in headers are the same header with different items, or are made from one shared base, whichever is cleaner; the choice is made in planning. They MUST share height, wordmark, mark, focus style and phone behaviour. The guest items stay in the homepage's column as 014 delivered them; the signed-in items run the full width of the window with the wordmark and the end controls close to its edges (owner, 2026-12-07).
- **FR-019**: The header MUST be 78px high on every page, signed in or out. Layouts that depend on the header's height (the calendar's full-height grid, the centred auth card, in-page anchor offsets) MUST fit it.
- **FR-020**: The signed-in header MUST show the homepage's wordmark and mark, "קליניקה" in both languages, taken from the same single place as the homepage's, so a rename is one edit per language for the whole product, including the product name in the browser tab title.
- **FR-021**: The signed-in navigation MUST contain, in this order: Dashboard, Calendar, Patients, Treatment types, Reminders, Receipts, with a current-page state that is clear without relying on colour alone. When the items do not fit the window, margins and gaps shrink first; if they still do not fit, the navigation moves to the drawer. No item is ever cut off, overlapped or shortened with an ellipsis.
- **FR-022**: The patient search, its results list, the language switch, the user menu and sign-out MUST behave exactly as today. The notification bell and the user menu's "Profile" and "Settings" items MUST be kept and restyled, behaving as today.
- **FR-023**: Where the navigation does not fit beside the other controls, it MUST fold into the phone drawer, with the wordmark and the menu button visible in the header. Every text in the drawer MUST be in the page's language.
- **FR-024**: On every page, the header MUST NOT show one set of items and then switch to the other. On the pages only a signed-out visitor can see (the homepage, per FR-044, and the four auth pages) the header MUST show the guest items from the first paint, as part of the page the server sends, without waiting for the sign-in check and without reading the visitor's cookies, so these pages can later be served as static pages. On every other page, what depends on the sign-in status stays hidden until it is known, then the proper items are shown; while it is unknown the header keeps its height and shows only what both sets share (owner, 2026-12-07).

**Auth pages**

- **FR-025**: The four auth pages MUST be in the Plum & Crimson look and sized for the 78px header: the whole card is visible without scrolling at 1280×720 and larger, and the page scrolls normally on smaller windows and phones.
- **FR-026**: The auth pages MUST keep every field, link, message and flow they have today: password and Google sign-in, sign-up, the reset-link request and its confirmation, setting a new password, lockout and invalid-link messages, and the return to the page the visitor came from. Field errors and form errors are shown as tooltips attached to the field or the form they refer to, positioned above it (never below) so that an error never changes the card's height and never covers the next field or the submit button; they stay visible while the error stands (not only on hover) and are announced to assistive technology (owner, 2026-12-07).
- **FR-027**: Error, success and information messages on 015's screens MUST use the palette's meaning colours, not ad-hoc colours.

**"Coming soon" pages**

- **FR-028**: Reminders and Receipts MUST each have a page for signed-in users in the new look that states the feature is not available yet. The pages MUST NOT show data, figures, fields, sample content, dates, descriptions of what the feature will do or promises of delivery.
- **FR-029**: The "coming soon" placeholder MUST be one building block, reused later for the patient page's sections and the dashboard's revenue tile, so every "coming soon" in the product looks the same.
- **FR-030**: Signed-out visitors opening either address MUST be sent to sign-in, as for every other app page.

**System screens and toasts**

- **FR-031**: The not-found pages and the error screens MUST be in the new look in both languages and keep their present actions, except that the not-found page's link leads to the home page (owner, 2026-12-07). When an error has a code, the code is shown alone, without a label. The last-resort global error screen MUST stay readable if styles fail to load.
- **FR-032**: Toasts MUST be in the new look and keep their present behaviour: kinds, position, timing, dismissal and announcement to assistive technology.

**Language, direction, sizes**

- **FR-033**: Hebrew is the default and is designed first. Every 015 screen MUST read right to left in Hebrew and be the left-to-right mirror in English, including icons that imply direction and the side the drawer opens from.
- **FR-034**: Left-to-right fragments inside Hebrew text MUST display in the correct order.
- **FR-035**: Existing wording MUST NOT change, except the English name in the signed-in header, which becomes the wordmark (FR-020), and the not-found page's link text, which becomes "back to the home page". New texts (the two navigation labels, the "coming soon" pages, any new accessible labels) MUST exist in both languages; the Hebrew is approved by the owner in the mockup round and the English on the finished page. Nothing ships with wording the owner has not approved.
- **FR-036**: Every 015 screen MUST be fully usable from 360px wide to large desktop screens with no sideways page scrolling.

**Accessibility**

- **FR-037**: Text and interactive elements MUST meet WCAG 2.1 AA contrast: 4.5:1 for text, 3:1 for large text and focus indicators. Teal text on the ice ground uses the darker teal. The resting edges of fields, the search field, the language switch and secondary buttons follow the approved mockup and may be fainter than 3:1 (owner, 2026-12-07); each such control is still recognisable by its label, icon or text, and its focus ring meets 3:1.
- **FR-038**: Every interactive element MUST be reachable and operable by keyboard and show a visible focus ring on every surface colour it sits on. The menu and the drawer MUST open, close and handle focus as today.
- **FR-039**: Each page MUST keep one main heading and a logical heading order. Accessible names of controls MUST be kept or improved, never removed.
- **FR-040**: Motion MUST be limited to short functional transitions (the drawer, the menu, toasts, the progress bar) and MUST be disabled for visitors who have asked their device to reduce motion.

**Stability for existing checks**

- **FR-041**: Every existing test hook (`data-testid` and `data-cy` attributes) on the screens 015 moves MUST be kept on the element that plays the same role. New elements get new hooks; no existing hook is renamed or removed.
- **FR-042**: Existing automated checks that assert the old look itself (for example a check that the legacy colour names exist, or checks of the old header's content) will no longer hold. They MUST be listed during planning. What test work is done, and when, is agreed with the owner before any test is written or run.

**Clean-up**

- **FR-043**: Each old style file, CSS Module and typeface MUST be deleted in the feature that moves its last user. In 015 that covers whatever only the header, the drawer, the auth pages, the system screens and the toasts used; the list is established in planning. Heartwood colours and files still used by the pages not yet moved MUST stay untouched.
- **FR-044**: A signed-in user who opens the marketing homepage MUST be sent to the dashboard, in their language, before the homepage is shown. The legal pages stay open to signed-in users. Signed-out visitors see the homepage as before.

### Key Entities

- **Approved app mockup**: the single HTML file the owner approves; the visual reference for 015 and the area features.
- **Design language (app)**: the Plum & Crimson palette and typeface from 014, extended with meaning colours, appointment-status colours, neutral surface and border colours, the treatment-tint rule, and the sizes, rounding and shadows of controls.
- **Building blocks**: the shared interface pieces; 015 builds those its screens use (group F), the rest are built with their first screen.
- **Header**: the one site header, with a guest set and a signed-in set of items.
- **Wordmark**: the product's displayed name and mark, defined once per language and used by the homepage and the header alike.
- **"Coming soon" placeholder**: the designed block shown wherever a promised feature does not exist yet.
- **Screen inventory**: groups A to E, each of which moves as a whole.
- **Test hooks**: the existing attributes automated checks use to find elements.

## Success Criteria _(mandatory)_

### Measurable Outcomes

**Mockup round**

- **SC-001**: The owner approves one mockup file that contains 100% of the screens named in User Story 1; planning starts only after the approval is recorded in this document.

**Whole feature**

- **SC-002**: On 100% of the screens in groups A to E, in both languages, a visual review finds zero elements in the Heartwood look (its colours, typefaces, leaf mark, beige ground), and the owner confirms each screen matches the approved mockup.
- **SC-003**: 100% of the actions and flows available on these screens before 015 complete with the same result in no more steps than before, with one accepted exception (owner, 2026-12-07): between 901 and 1279px the navigation links are in the drawer, one more click than before; the change contains zero backend, database or stored-data changes.
- **SC-004**: At 360, 768, 1024, 1440 and 1920px wide, in both languages, every 015 screen has no sideways page scrolling and every action is reachable.
- **SC-005**: An accessibility audit of every 015 screen, in both languages, reports zero colour-contrast failures at WCAG 2.1 AA, and a keyboard-only walk-through reaches and operates 100% of the controls with a visible focus ring.
- **SC-006**: 100% of the test hooks that existed on these screens before 015 exist after it on elements playing the same role (compared as a before / after inventory).
- **SC-007**: No 015 screen is slower than before: on the same device and connection, its main content appears in no more time than before the redesign, within a measuring tolerance of 10% on development timings.
- **SC-008**: The calendar, patients, dashboard and treatment-types pages look exactly as before apart from the header above them, and each still completes its main action (open the calendar and an appointment; open a patient; open the dashboard; open the treatment-type dialog).

**Header**

- **SC-009**: Across the homepage and the four auth pages (signed out), the legal pages (signed in and signed out), the two "coming soon" pages and the four app pages (signed in), the header's height is 78px in 100% of cases and the content shifts zero pixels because of the header when moving between them or when sign-in state resolves.
- **SC-010**: Changing the product name takes one edit per language and changes the header (guest and signed-in), the drawer, the footer and the browser tab title together.
- **SC-011**: At every width, in both languages, the signed-in header either shows all six navigation items and every control in full, with no overlap, wrapping, clipping or ellipsis, or has the navigation in the drawer. The aim is the full row from 1280px up; if it does not fit there after margins and gaps are reduced, the switch to the drawer happens at the smallest width that fits, and that width is reported to the owner.

**Auth pages**

- **SC-012**: At 1280×720, each of the four auth pages shows its whole card under the header with zero page scrolling, in both languages, in every state including all errors showing; an error never changes the card's height.
- **SC-013**: A visitor going from the homepage's "open an account" to the sign-up page sees one look: the owner confirms zero elements of the old look on the four auth pages.

**"Coming soon" pages, system screens, toasts**

- **SC-014**: The Reminders and Receipts pages contain zero data, figures, fields or sample content, and 100% of their texts exist in both languages in wording the owner approved.
- **SC-015**: The not-found pages and the three error screens are confirmed by the owner to be in the new look, and each offers the same actions as before apart from the not-found link (FR-031). The three kinds of toast are restyled in 015 and confirmed by the owner when a feature first shows one.

## Out of Scope

- Redesigning the calendar, the patients pages, the dashboard and the treatment-types page: their own features. In 015 they only fit under the new header.
- The Month view, the patient page's side menu, age, next appointment, quick actions and "coming soon" sections, the revenue tile change and the new colour picker: decided, recorded above, built in the area features.
- Building blocks that no 015 screen uses.
- Any working reminders, receipts, herbal prescriptions, tongue and pulse findings, points or treatment series. Only "coming soon" placeholders are shown, and in 015 only the Reminders and Receipts pages.
- Any backend, database, authentication or stored-data change (sending a signed-in user from the homepage to the dashboard is a routing rule in the web app, not an authentication change).
- Restyling the AI assistant (drawn in the mockup round only; restyled after 013 is merged).
- Dark mode.
- Making the notification bell, "Profile" or "Settings" do something.
- Changes to existing wording (apart from FR-035's exceptions), to the homepage's content or to the legal pages.
- New product-screen images for the homepage.
- A final product name, pricing or trial terms.

## Assumptions

- Navigation stays in the top header, as the owner asked for the header to be redesigned; the side navigation drawn in the homepage mockup's full app frame is not adopted.
- "Does not need to be 1:1 with the images" means the look (colours, type, shapes, density, the character of the controls) is followed, while layout and content follow what the real screens contain and what the owner approves in the mockup round.
- "Create the mockups for that as well" (clarification on the not-yet-existing features) is read as: the mockup draws both the "coming soon" placeholder and a proposal of the finished section. Only the placeholder is built.
- The navigation labels follow the app's existing wording (for example the calendar keeps its present Hebrew label, although the image uses another word); "Reminders" and "Receipts" take the Hebrew words used in the homepage image, subject to the owner's approval in the mockup round.
- The mockup round is Hebrew, at desktop and phone widths; English and tablet widths are reviewed on the finished screens.
- A toast, the user menu and the header appear above Heartwood pages until those pages move. This mixed state between features is accepted, as it was for the guest header in 014.
- The Plum & Crimson design system may be extended with the colours and sizes a working app needs; the Heartwood system is not extended.
- The order of the area features (suggested: calendar, patients, dashboard with treatment types) is the owner's call when each is started.
- The `dev` branch's automated browser checks already have failures unrelated to this work; they are not a measure of this feature.
- The owner is asked before any test is written or run.
- The test-only error page used by automated checks keeps working and is not a user-facing screen.
- Supported browsers are the same current browsers the rest of the product supports.
- How the screens are built follows the project's constitution and conventions (Tailwind utilities mapped to Plum & Crimson tokens, one component per file, no inline styles, no new CSS Modules, signed-in pages as client-rendered pages with client-side data fetching) and is decided in the planning phase, not here.
