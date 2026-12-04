# Feature Specification: Homepage Redesign — Plum & Crimson Pastel Bands

**Feature Branch**: `014-homepage-redesign`

**Created**: 2026-12-02

**Status**: Approved (owner, 2026-12-02)

**Input**: User description: "Redesign the public marketing homepage so it matches the design direction the owner approved (Plum & Crimson 'pastel bands'), replacing the current Heartwood-styled homepage. Hebrew-first with an English translation and full right-to-left support; responsive from phone to desktop; honest content only (remove the invented ratings and city claims, no pricing and no 'free'); placeholder wordmark."

## Reference Material

- **Approved full-page reference (desktop, Hebrew)**: `apps/web/.impeccable/mocks/round3/homepage-approved.html`. Approved by the owner on 2026-12-02 for section order, the layout of every section including the footer, and the Hebrew wording. It is the round-2 mockup below, reordered and extended.
- **Origin of the look**: `apps/web/.impeccable/mocks/round2/b4-plum-hero.html`, hero arrangement "Slanted" (the default when the file opens). The other five hero arrangements and the switcher bar in that file are mockup tooling, not part of the design. Where it differs from the full-page reference (section order, band colours and sides, removed links), the full-page reference wins.
- **Approved phone reference for the hero**: `apps/web/.impeccable/mocks/round3/phone-hero-options.html`, option "A · Cropped" (the default when the file opens). Options B and C and the switcher bar are not part of the design. It shows the phone header, the stacked hero and the cropped calendar. The section drawn under the hero in that file is only there to show the overlap; section order follows the full-page reference.
- **Approved scroll entrance**: `apps/web/.impeccable/mocks/round4/scroll-entrance.html`, option "5 · Bands slide" with speed "Calm" and hero "Still" (the defaults when the file opens). The other options, the switcher bar, the Replay button and the replay when a section re-enters the window are mockup tooling, not part of the design.
- **Working files of the mockup round, not references**: `round3/full-page-sections.html` (layouts A and B of the added sections) and `round3/full-page-order.html` (three section orders).
- **Product facts and brand commitments**: `apps/web/PRODUCT.md`.
- **Style model**: cliniko.com — pastel colour bands with angled shapes, plain-spoken copy, with product screens standing where Cliniko uses illustrations.

The reference files are static, fixed at 1440px wide (390px for the phone hero), in Hebrew only, and their product screens are drawn for the mockup. Wherever this specification and a mockup disagree, this specification wins.

## Clarifications

### Session 2026-12-02

- Q: Where do the new Plum & Crimson colours and the Rubik typeface apply in this feature? → A: The public marketing homepage only. Sign-in/sign-up pages and the signed-in app keep the Heartwood look; re-skinning them is a later feature. (The guest header, next answer, is the one exception.)
- Q: The site header is shared by every page. How far does this feature restyle it? → A: The guest (signed-out) header only, wherever it appears, which includes the sign-in and sign-up pages. The signed-in app header stays as it is; a signed-in user visiting the homepage sees the current app header above the new page.
- Q: Which sections beyond the four in the mockup are in scope, and where do the mockup's navigation links lead? → A: Add on-page sections further down the homepage so the navigation works by scrolling: a capabilities overview (including receipts and the AI assistant), security & privacy, and FAQ. No separate pages. These sections need design and copy that the approved mockup does not cover.
- Q: How are the three product screens (weekly calendar, patient record, WhatsApp conversation) produced? → A: As images exported from the approved mockup's drawn screens. Hebrew images only for now; no English versions are made in this feature, so the English page shows the Hebrew screens. Blurring when the images are scaled is accepted. The rest of the app is redesigned in later features.
- Q: How does the wide weekly-calendar image in the hero behave on a phone? (Three options were mocked up in `apps/web/.impeccable/mocks/round3/phone-hero-options.html`.) → A: Option A, "Cropped": phones show a second export of the calendar cropped to three days at full size, with the WhatsApp-reminder card over its lower corner; tablets and desktop show the full week. The calendar hangs below the hero band at every width.
- Q: The capabilities overview, security & privacy, FAQ and footer have no approved mockup. How are their design and content settled? → A: By a mockup round before planning. The approved mockup is extended with these sections and a footer in the same style, with draft Hebrew copy, as one switchable HTML file; the owner approves or corrects it, and the approved file becomes the reference in this spec. Planning waits for that approval.
- Q: What goes in the homepage footer, given that the privacy, terms and contact pages it links to today do not exist? → A: A minimal footer (wordmark, copyright line, language switch, and the same links as the header) plus links to a privacy-policy page and a terms page, both created in this feature. The legal text comes from the owner or their lawyer; it is not written by the assistant. No contact link.
- Q: Who writes and approves the final Hebrew and English wording? → A: The assistant drafts the Hebrew for every section in the mockup round and the owner corrects or approves it there. The English is translated from the approved Hebrew and the owner approves it when reviewing the finished page. Nothing ships with wording the owner has not approved.
- Q (mockup round): Which layout of the added sections is approved? → A: Layout "A · Cards": capabilities as six cards in a three-by-two grid on the light-blue ground; security & privacy as text beside a card of four points; FAQ as a centred list of six questions whose answers open and close, the first open; a plum footer.
- Q (mockup round): Is the Hebrew wording approved? → A: Yes, the Hebrew wording in the full-page reference is approved for every section.
- Q (mockup round): In what order do the sections come? The owner did not want the treatment-types section directly under the hero. → A: Hero, patient record, WhatsApp reminders, demo-data notice, treatment types, capabilities, security & privacy, FAQ, footer. So that the colour bands keep alternating under the hero, the patient-record band sits on a white ground with its screen on the side opposite the hero's calendar, and the reminders band sits on the light-blue ground.
- Q (mockup round): How do the sections enter as the visitor scrolls? (Five treatments were mocked up in `apps/web/.impeccable/mocks/round4/scroll-entrance.html`.) → A: Option "5 · Bands slide", calm speed. Each section below the hero enters as a whole band, background and colour shapes included: it fades in while sliding a short distance in from the side, alternating sides down the page, starting from the right (patient record from the right, reminders from the left, and so on). Inside a band only the cards move: they fade up one after another, just after the band arrives. The hero stays still on load and the footer stays still. Each section enters once per page view.

### Session 2026-12-02 (Phase B gate)

- Q: The 78px guest header makes the sign-in and sign-up pages taller than the window (they are sized for the 64px app header). Adjust them? → A: No. The guest header stays 78px as in the reference; the auth pages are handled in a later feature.
- Q: While sign-in state is loading on app pages, may the header briefly show the app navigation instead of today's "Features / About"? → A: Yes, acceptable.
- Q: Sections already on screen when the page loads: slide in or appear still? → A: Slide in, as in the approved scroll-entrance mockup (also on reload).
- Q: Is the demo phone number in the patient-record screen acceptable? → A: It must not be a possible phone number. It was changed in the mockups to `054-555-014` (9 digits; Israeli mobile numbers have 10).
- Q: The approved security line says the password is stored encrypted, but it is stored as a one-way hash. Correct it? → A: Yes. The line reads "הסיסמה נשמרת בצורה שאי אפשר לשחזר" (English: the password is stored in a form that can't be recovered).
- Q: The approved FAQ answer to "who sees my patients' data" begins "רק אתם" (only you), but the service operator and hosting can technically reach stored data. Change it? → A: Yes. It begins "רק אתם. קליניקות אחרות לא יכולות לראות את המידע שלכם" (only you; other clinics can't see your data), followed by the rest of the approved answer.
- Q: May the English page show the language switch's "עברית" label? → A: Yes; it is an allowed exception to SC-004.
- Q: Rubik is preloaded on every page, including signed-in ones. Keep it? → A: Yes, keep early loading on.

### Session 2026-12-02 (Phase D gate)

- Q: On the marketing pages a signed-in visitor first gets the 78px guest header, then the unchanged 64px app header once sign-in state is known, so the page moves up 14px once. Accept it (amends User Story 5, scenario 2)? → A: Yes, accepted for now. Scenario 2 holds except for this one 14px header-height shift for signed-in visitors; reserving a 78px header slot on marketing pages can be done later.

## User Scenarios & Testing _(mandatory)_

### User Story 1 - A practitioner understands the product and starts signing up (Priority: P1)

An Israeli Chinese Medicine practitioner who runs their own clinic opens the homepage on a desktop computer, in Hebrew. Within the first screen they understand that this is a clinic management tool made for someone like them, they see what the product looks like, and they can start opening an account.

**Why this priority**: This is the reason the homepage exists. The owner considers the current homepage generic; the approved design is what makes the page speak to this one audience.

**Independent Test**: Open the Hebrew homepage at desktop width as a signed-out visitor, compare it side by side with the approved full-page reference, and follow the "open an account" call to action to the sign-up page.

**Acceptance Scenarios**:

1. **Given** a signed-out visitor on the Hebrew homepage at desktop width, **When** the page loads, **Then** they see, top to bottom: the navigation with the wordmark, sign-in and a crimson "open an account" call to action; the hero with a two-line headline, a short description and a weekly-calendar product screen; the patient-record band on a white ground; the WhatsApp-reminders band on a light-blue ground; the demo-data notice; the "your treatment types, in your colours" row with four example treatment cards; a capabilities overview of six cards; a security & privacy section; an FAQ; and a plum footer.
2. **Given** the hero at desktop width, **When** the visitor looks at the bottom edge of the hero's colour band, **Then** the weekly-calendar screen hangs below that edge by roughly 44px, overlapping the section beneath it, as in the mockup.
3. **Given** the homepage, **When** the visitor activates "open an account", **Then** they arrive at the sign-up page; **When** they activate "sign in", **Then** they arrive at the login page.
4. **Given** the homepage next to the approved full-page reference at 1440px wide, **When** the owner compares them, **Then** section order, the layout of each section, palette, angled shapes, type, wording and the hero overlap match the reference.
5. **Given** the navigation, **When** the visitor activates "Features", "Security & privacy" or "FAQ", **Then** the page scrolls to that section of the homepage; **When** they activate "Home" or the wordmark, **Then** they are taken to the top of the homepage.
6. **Given** the FAQ, **When** the page loads, **Then** the first answer is open and the others are closed; **When** the visitor activates a question, **Then** its answer opens or closes, by mouse, touch or keyboard, and this works without scripts.

---

### User Story 2 - The page states nothing that is not true (Priority: P1)

A visitor reads the homepage and is not shown any proof, number or offer that does not exist. The invented claims on the current homepage are gone.

**Why this priority**: The current homepage shows a made-up rating, a made-up customer count and made-up cities. Publishing invented proof for a product that handles patient records is a trust and legal risk, and removing it is a stated requirement of the owner.

**Independent Test**: Read every visible string on the homepage, the browser tab title, the search-result description and the link-preview text, in both languages, and check them against the allowed and forbidden lists below.

**Acceptance Scenarios**:

1. **Given** the homepage in either language, **When** all of its text is read, **Then** it contains no rating, no customer or clinic count, no city or country claim, no testimonial, no customer logo, no price, and no "free" (Hebrew "חינם" or equivalent).
2. **Given** the homepage, **When** capabilities are described, **Then** the only capabilities mentioned that are not yet available to users are the three the owner approved: WhatsApp appointment reminders, invoicing/receipts, and the AI assistant.
3. **Given** the security & privacy section and the FAQ, **When** each statement is checked against the product as it actually is, **Then** every statement is true; nothing describes a protection, certification or policy that does not exist.
4. **Given** any product screen on the homepage, **When** the visitor looks at it, **Then** the names, phone numbers and clinical details in it are fictional, and a notice on the page says the screens show demo data and the names are not real patients.

---

### User Story 3 - A practitioner reads the page on a phone or tablet (Priority: P2)

A practitioner opens the link on their phone between treatments. The page is fully readable and usable without zooming or sideways scrolling, and they can still start opening an account.

**Why this priority**: The audience works away from a desk and is reached over WhatsApp, so many first visits will be on a phone. The approved references define the phone layout of the hero only; the rest of the phone and tablet layout is defined by the requirements below.

**Independent Test**: Open the homepage at phone, tablet and desktop widths in both languages and confirm every section and the call to action are usable with no sideways scrolling.

**Acceptance Scenarios**:

1. **Given** a phone-width screen (360px wide), **When** the homepage loads in either language, **Then** there is no sideways scrolling, all text is readable without zooming, and every section of the page is present.
2. **Given** a phone or tablet, **When** the visitor wants to open an account or sign in, **Then** both actions are reachable from the top of the page without scrolling sideways.
3. **Given** any width between phone and large desktop, **When** the page is resized, **Then** no content overlaps other content illegibly, and no product screen is cut off in a way that hides its point.

---

### User Story 4 - An English-reading visitor gets a complete, mirrored page (Priority: P2)

A visitor who prefers English switches language and sees the same page fully translated and laid out left to right.

**Why this priority**: Hebrew is the default and is written first, but the product ships in both languages and a half-translated page looks broken.

**Independent Test**: Switch the homepage to English and confirm every string is translated and the layout, including the angled shapes, mirrors.

**Acceptance Scenarios**:

1. **Given** the Hebrew homepage, **When** it loads, **Then** the whole page reads right to left, including navigation order, text alignment, the side each product screen sits on, and the direction the angled shapes lean.
2. **Given** the English homepage, **When** it loads, **Then** every visible string outside the product-screen images, the tab title, the search description and the link-preview text are in English, and the layout is the left-to-right mirror of the Hebrew page. The product-screen images stay in Hebrew and each has an English text description.
3. **Given** Hebrew text containing left-to-right fragments (times such as 12:15, phone numbers, acupuncture point codes such as LI4), **When** it is displayed, **Then** the fragments read correctly and stay in the right order.

---

### User Story 5 - A signed-in practitioner lands on the homepage (Priority: P3)

A practitioner who is already signed in opens the homepage. They are offered a way into their dashboard rather than being asked to open an account.

**Why this priority**: This is existing behaviour that must survive the redesign; the mockup shows only the signed-out state.

**Independent Test**: Sign in, open the homepage and confirm the sign-up call to action is replaced by a way to the dashboard.

**Acceptance Scenarios**:

1. **Given** a signed-in practitioner, **When** they open the homepage, **Then** they are offered a link to their dashboard in place of "open an account" and "sign in".
2. **Given** the homepage while sign-in state is still being determined, **When** the page first appears, **Then** the page does not jump or rearrange once the state is known, except the one 14px header-height shift accepted in Clarifications (Phase D gate).

---

### User Story 6 - The owner swaps the product name later (Priority: P3)

The product name is undecided. When the owner picks one, the placeholder wordmark is replaced everywhere on the marketing homepage by changing it in one place.

**Why this priority**: "ClinicManager" is a working title and the mockup uses the placeholder "קליניקה". Scattering the placeholder through the page would make the rename error-prone.

**Independent Test**: Change the wordmark text in its single defined place and confirm the header, footer, product screens, tab title and link-preview text all show the new name.

**Acceptance Scenarios**:

1. **Given** the placeholder wordmark, **When** its text is changed in its single defined place for a language, **Then** every occurrence of the name on the homepage in that language changes with it, except the name drawn inside the product-screen images.

---

### Edge Cases

- English strings are often longer than the Hebrew ones: the two-line headline, navigation and buttons must not overflow or break the layout in English.
- On phones the full-week calendar would be too small to read, so the three-day cropped image is shown instead; it must not cause sideways scrolling.
- Between phone and desktop widths (tablets), the full-week calendar is shown stacked under the hero text and must stay within the screen width.
- At widths where the hero stacks vertically, the "hangs below the hero" overlap must not cover text of the next section.
- A visitor with reduced-motion preferences set must not be shown entrance or scroll animations.
- A visitor on a slow connection or with scripts blocked must still be able to read the full page content.
- If the chosen typeface fails to load, the page must remain readable in a fallback typeface without layout breakage.
- At 200% browser zoom on desktop the page must remain usable without sideways scrolling.
- Any link whose destination does not exist must not be shown (no dead links, no "coming soon" pages).
- Very wide screens (1920px and above): colour bands extend edge to edge while content stays within a comfortable reading width.

## Requirements _(mandatory)_

### Functional Requirements

**Structure and content**

- **FR-001**: The homepage MUST present, in this order: navigation, hero, patient-record band, WhatsApp-reminders band, demo-data notice (directly after the last product screen), treatment-types row, capabilities overview, security & privacy, FAQ, footer.
- **FR-002**: The hero MUST contain a two-line headline, a short description of the product for solo Chinese Medicine practitioners, and a weekly-calendar product screen. At desktop widths the calendar MUST extend roughly 44px below the bottom edge of the hero's colour band, overlapping the next section.
- **FR-003**: The treatment-types row MUST show a heading, a short explanation, four example treatment cards (each with a name, a kind of session, a duration and its own colour) and a note that these are examples the practitioner defines themselves.
- **FR-004**: The patient-record band MUST sit on a white ground directly under the hero and pair a heading and short explanation with a patient-record product screen placed on the side opposite the hero's calendar.
- **FR-005**: The WhatsApp-reminders band MUST sit on the light-blue ground and pair a heading and short explanation with a product screen showing a reminder message, the patient's confirmation, and the confirmation being recorded in the calendar. Its screen sits on the opposite side from the patient-record band's screen.
- **FR-006**: The page MUST show a notice that the product screens use demo data and that the names are not those of real patients.
- **FR-007**: Product screens on the homepage MUST contain only fictional people and details.
- **FR-007a**: The three product screens (weekly calendar with its two floating cards, patient record, WhatsApp conversation) MUST be images exported from the approved mockup's drawn screens. The weekly calendar is exported twice: the full five-day week for tablets and desktop, and a version cropped to three days at full size for phones. Only Hebrew versions are produced in this feature; the English page shows the same Hebrew images. Loss of sharpness when an image is scaled is accepted. The four treatment-type cards are page text, not images.
- **FR-008**: The homepage MUST include three further on-page sections, laid out as in the full-page reference:
  - a capabilities overview of six cards: appointment calendar, patient records, treatment summaries, WhatsApp reminders, receipts, AI assistant;
  - a security & privacy section with four points (each clinic's data kept separate; protected sign-in; attached documents opened through short-lived links with views and downloads recorded; encrypted connection) and a link to the privacy policy;
  - an FAQ of six questions (who it is for; whether anything is installed; whether it is in Hebrew; how patients get reminders; what the AI assistant does; who sees patient data), with answers that open and close and the first one open.
- **FR-008a**: The navigation links "Features", "Security & privacy" and "FAQ" MUST scroll to those sections of the homepage, and "Home" and the wordmark MUST lead to the top of the homepage. From another page that shows the guest header, the same links MUST open the homepage at that section.
- **FR-008b**: The design and content of the three added sections and the footer MUST match the approved full-page reference (layout "A · Cards").
- **FR-008c**: Every statement in the security & privacy section and the FAQ MUST be true of the product as it exists, or be one of the three approved not-yet-available capabilities. No certification, compliance standard, encryption claim or policy may be stated unless it actually exists.
- **FR-009**: Every link and button on the homepage MUST lead to a destination that exists. Links without a destination MUST NOT be shown.
- **FR-010**: The homepage MUST have a footer, available in both languages, on the plum ground, containing the wordmark, a copyright line, the language switch, the same links as the header (Features, Security & privacy, FAQ, sign in, open an account), and links to the privacy-policy and terms pages. It MUST NOT link to a contact page. (The current footer is English-only and links to privacy, terms and contact pages that do not exist.)
- **FR-010a**: This feature MUST add two public pages, a privacy policy and terms of use, reachable from the footer in both languages and showing the guest header and the footer.
- **FR-010b**: The text of the privacy policy and the terms MUST be supplied or approved by the owner (or their lawyer). No legal text is invented. Until that text is in place, the two pages and their footer links MUST NOT be published, and the feature is not complete.

**Look**

- **FR-011**: The homepage MUST use the "Plum & Crimson" palette in these roles: plum `#3A2540` for headings; `#3B3640` for body text; crimson `#C22450` for the primary call to action; teal `#0C7C88` for links and the logo; light blue `#E4F1F5` for the band ground; lavender `#D8D2F2`, mint `#9BDCC6`, yellow `#F8E496` and pink `#F7BBD1` for the decorative shapes.
- **FR-012**: Decorative shapes MUST be straight-edged and angled, with no curved shapes, blobs or blurs, placed as in the full-page reference; the hero uses the "Slanted" arrangement.
- **FR-013**: The homepage MUST be set in the Rubik typeface for both Hebrew and Latin text, as in the mockup.
- **FR-014**: Nothing of the previous Heartwood homepage design (blurred colour blobs, serif accent words, rotating seal, six-card feature grid, clay accent colour) may remain on the homepage.
- **FR-015**: The new colours and typeface MUST apply to the public marketing homepage, and to the two new legal pages of FR-010a, only (plus the guest header, FR-017). Sign-in, sign-up and password pages and every signed-in app screen MUST keep their current Heartwood look; the Heartwood theme itself is not changed or removed by this feature.

**Navigation and header**

- **FR-016**: On the homepage a signed-out visitor MUST see a header matching the full-page reference: wordmark, the navigation links "Home", "Features", "Security & privacy" and "FAQ" (FR-008a), sign-in, and a crimson "open an account" call to action.
- **FR-017**: The header is shared with the signed-in app. This feature MUST restyle the guest (signed-out) header only, wherever it appears, which includes the sign-in and sign-up pages. The signed-in app header MUST stay exactly as it is, including when a signed-in user is on the homepage.
- **FR-018**: "Open an account" MUST lead to sign-up and "sign in" MUST lead to login.
- **FR-019**: A signed-in visitor on the homepage MUST be offered a link to their dashboard in place of the sign-up and sign-in actions, and sees the existing signed-in app header above the new page.
- **FR-020**: The language switch MUST remain available from the homepage.

**Honest content**

- **FR-021**: The homepage MUST NOT show ratings, customer or clinic counts, city or country claims, testimonials, customer logos, prices, or the word "free" in any language.
- **FR-022**: The existing invented claims ("4.9 from 312 clinics", "Tel Aviv, Berlin & London", "Get started free" and their Hebrew counterparts) MUST be removed from the page and from its stored texts, so they cannot reappear.
- **FR-023**: The only not-yet-available capabilities the homepage may mention are WhatsApp appointment reminders, invoicing/receipts, and the AI assistant.
- **FR-024**: The same honesty rules MUST apply to the browser tab title, the search-result description and the link-preview text.

**Name**

- **FR-025**: The homepage MUST use the placeholder wordmark "קליניקה", defined in one place per language so that a later rename is a single change. The wordmark drawn inside the product-screen images is outside this rule; a rename means re-exporting those images.

**Language and direction**

- **FR-026**: Hebrew MUST be the default language of the homepage. Every visible string, plus the tab title, search description and link-preview text, MUST exist in both Hebrew and English, with no text fixed in a single language. The one exception is the text inside the product-screen images (FR-007a), which is Hebrew in both languages.
- **FR-027**: In Hebrew the page MUST read right to left; in English it MUST be the left-to-right mirror, including the side each product screen sits on and the direction of the angled shapes. The product-screen images themselves are not mirrored or translated.
- **FR-028**: Left-to-right fragments inside Hebrew text (times, phone numbers, point codes) MUST display in the correct order.
- **FR-029**: The Hebrew wording MUST be the wording in the approved full-page reference; the owner may still correct individual lines when reviewing the finished page. The English wording MUST be a translation of the approved Hebrew and MUST be approved by the owner when they review the finished page. No wording ships without the owner's approval.

**Responsive behaviour**

- **FR-030**: The homepage MUST be fully usable from 360px wide up to large desktop screens, with no sideways scrolling at any width, in both languages.
- **FR-030a**: Below desktop width each band MUST stack into a single column with its text first and its product-screen image or card after it. On phones the four treatment-type cards MUST sit two per row, the six capability cards one per row, and the footer's links MUST wrap or stack without sideways scrolling.
- **FR-030b**: On phones the hero MUST show the three-day cropped calendar image at a size where appointment names are readable; on tablets and desktop it MUST show the full week. At every width the calendar MUST hang below the bottom edge of the hero band without covering the text of the next section.
- **FR-030c**: On phones the navigation links MUST fold into a menu, while the wordmark and the "open an account" action stay visible in the header.
- **FR-031**: On wide screens the colour bands MUST extend edge to edge while content stays within a maximum reading width.
- **FR-032**: The sign-up and sign-in actions MUST be reachable from the top of the page at every width.

**Quality**

- **FR-033**: Text and interactive elements MUST meet WCAG 2.1 AA colour contrast. Every interactive element MUST be reachable by keyboard and show a visible focus indicator. The page MUST have one main heading and a logical heading order.
- **FR-034**: Decorative shapes MUST be ignored by screen readers. Each product-screen image MUST carry a text description, in the language of the page, that conveys what the screen shows.
- **FR-035**: As the visitor scrolls, each section below the hero MUST enter once per page view as a whole band (background and colour shapes included), fading in while sliding a short distance in from the side, the sides alternating down the page starting from the right in Hebrew; inside a band, the cards (treatment types, capabilities, security points, FAQ questions) MUST then fade up one after another. The hero and the footer MUST NOT animate. The motion MUST be calm (under one second per band), MUST never widen the page or cause sideways scrolling, and MUST never shift the layout. All motion MUST be disabled for visitors who have asked their device to reduce motion; they see every section in place.
- **FR-036**: The full page content MUST be readable, and visible to search engines, without waiting for scripts to run.
- **FR-037**: This feature MUST NOT change any backend behaviour, collect any new visitor data, or alter any signed-in application screen.

### Key Entities

- **Homepage copy**: the set of texts shown on the homepage, held once per language (Hebrew, English), including headline, section texts, button labels, notices, footer texts and the page's title and descriptions.
- **Legal pages**: the privacy policy and the terms of use; owner-supplied text, held once per language.
- **Wordmark**: the product's displayed name; currently the placeholder "קליניקה"; defined once per language.
- **Product-screen images**: the Hebrew images exported from the approved mockups (weekly calendar in a full-week and a three-day phone version, patient record, WhatsApp conversation), each with a text description per language.
- **Demo data set**: the fictional practitioner, patients, appointments, treatment types, clinical details and messages shown inside the product screens.
- **Palette and type**: the named colours and typeface of the "Plum & Crimson" direction and the role each plays.

## Success Criteria _(mandatory)_

### Measurable Outcomes

- **SC-001**: Viewed at 1440px wide next to the approved full-page reference, the Hebrew homepage is confirmed by the owner to match it in section order, section layout, palette, shapes, type, wording and hero overlap; viewed at 390px wide, the hero is confirmed to match the approved phone reference.
- **SC-002**: A full read of the homepage, its tab title, search description and link-preview text in both languages finds zero ratings, counts, city claims, testimonials, logos, prices or uses of "free".
- **SC-003**: At 360, 768, 1024, 1440 and 1920px wide, in both languages, the page has no sideways scrolling and every section and both account actions are usable.
- **SC-004**: 100% of visible homepage strings exist in both languages; the English page contains no untranslated Hebrew other than the placeholder wordmark, the language switch's "עברית" label and the text inside the product-screen images, and the Hebrew page contains no stray English other than intentional Latin terms (such as acupuncture point codes and "WhatsApp" where the owner's copy uses it).
- **SC-005**: A first-time visitor can reach the sign-up page in one action from the top of the homepage at every tested width.
- **SC-006**: Zero links on the homepage lead to a missing page; the privacy-policy and terms links open pages whose text the owner has supplied or approved.
- **SC-007**: On a typical mobile connection the main content of the page is visible within 2.5 seconds, and the page scores no lower than the current homepage on standard page-quality audits for performance, accessibility and search-engine readiness.
- **SC-008**: Changing the product name on the homepage takes one edit per language, plus re-exporting the product-screen images.
- **SC-009**: Every signed-in app screen and the signed-in header look exactly as they did before this feature; on the sign-in, sign-up and password pages the only visible change is the guest header.
- **SC-010**: Every statement in the security & privacy section and the FAQ can be traced to something true about the product today or to one of the three approved not-yet-available capabilities.

## Assumptions

- The approved references define the desktop page and the hero on phones. They do not define the phone or tablet layout of the other sections, the English copy, the legal pages, or the signed-in state; those follow the requirements above and are reviewed by the owner on the finished page.
- The signed-in homepage behaviour that exists today (a link to the dashboard instead of sign-up) is kept.
- The language switch that exists in the header today is kept, although the mockup does not draw it.
- The placeholder wordmark "קליניקה" is shown in both languages until the owner decides a name; no English placeholder name is invented.
- The six-card feature grid of the current homepage is removed; its role is taken over by the new capabilities overview, designed in the new visual language.
- Of the round-2 mockup's three "learn more" links, the hero's "all capabilities" link scrolls to the capabilities overview. The other two ("see a patient record", "how reminders work") have no destination and are left out, as in the approved full-page reference.
- The security statements were checked against the code on 2026-12-02: clinic data separation, hashed passwords, lockout after failed sign-ins, Google sign-in, short-lived document links, and recording of document views and downloads all exist. "Encrypted connection" holds because the production site is served over HTTPS; it is re-checked before release.
- On the sign-in and sign-up pages the restyled guest header sits above pages that keep their Heartwood look; this mismatch is accepted until those pages are re-skinned in a later feature.
- Sign-up and login pages already exist and are the destinations of the two account actions.
- The product-screen images show the product in the new look and with details (for example herbal prescriptions, tongue and pulse findings, a receipts tab) that the app does not have today. The owner accepts this; the app itself is redesigned in later features, and the page's demo-data notice stays.
- The demo names in the mockup are fictional and the phone number shown is not a real subscriber's number; this is re-checked before release.
- No pricing, trial terms or final product name will be decided as part of this feature.
- The two new legal pages are new public pages with no Heartwood version, so they take the new look; this is the one extension of the "homepage only" theme decision.
- Whether the legal pages are supplied in both languages at once or Hebrew first is the owner's call when they deliver the text; each language's footer links only to a page that exists in that language.
- No backend, database or authentication change is needed.
- Supported browsers are the same current browsers the rest of the product supports.
- Existing automated checks for the homepage and the shared header refer to content this feature removes (the rating and city claims, the old hero). They will need to be updated or retired; what test work is done, and when, is agreed with the owner during planning.
- How the page is built follows the project's constitution and conventions and is decided in the planning phase, not here.
