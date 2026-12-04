# Honesty audit: 014 homepage redesign

Date: 2026-12-02 (T065 rewording added 2026-12-03). Scope: T039, T039a, T040 (FR-007, FR-008c, FR-021 to FR-024, SC-002, SC-010). Read-only audit; no copy, image or `apps/api` change was made. Part of the audit (T037) belongs to the coordinator and is not covered here.

## 1. T039: invented proof (FR-021 to FR-024, SC-002)

Method: parsed `apps/web/messages/he.json` and `en.json` (namespaces `marketing`, `header`, `languageSwitcher`; `marketing.footer` is inside `marketing`), regex-scanned every string for digits, "free"/"חינם"/"בחינם", "trial"/"ניסיון", currency signs, `%`, star glyphs; ran `grep -rniE "312|4\.9|Berlin|Tel Aviv|תל.?אביב|free|חינם|Clinic Manager|testimonial|₪|rating|stars|trusted by"` over `apps/web/src/features/marketing`, `apps/web/src/app/[locale]/(marketing)` and `apps/web/src/components`; viewed all four exported PNGs.

| Requirement | Result | Evidence |
|---|---|---|
| FR-021 no ratings, customer/clinic counts, city/country claims, testimonials, logos, prices, "free" | PASS | Only digits in the marketing messages are treatment durations (45/30/60/30 minutes, labelled as examples by `marketing.types.note`) and `titleLine1/2` keys. No currency, `%`, star, "free", "חינם", "trial" strings. No hits in marketing/guest-header code. |
| FR-022 old claims ("4.9 from 312 clinics", "Tel Aviv, Berlin & London", "Get started free") removed from page and stored texts | PASS | No `312`, `4.9`, `Berlin`, `Tel Aviv`, `תל אביב`, `free` hit in marketing code, `he.json` or `en.json`. |
| FR-023 only the three approved not-yet-available capabilities mentioned | PASS (see section 3 for approved-future mapping) | Not-yet-available mentions are only WhatsApp reminders, receipts and the AI assistant. See owner questions O2 and O3 for two screen details that go beyond this. |
| FR-024 same rules for tab title, search description, link preview | PASS | `marketing.meta.title/description/ogTitle/ogDescription` (he and en) contain only the positioning sentence and the three approved capability names plus calendar, records, notes. `{brand}` is the only interpolation. |
| Demo data notice | PASS | `marketing.demoNotice` states the names are not real patients; image alts say "with demo data". |
| Remaining string "Clinic Manager" | Known, accepted | `apps/web/src/app/layout.tsx:8-9` (root default and template `%s · Clinic Manager`), overridden by the homepage metadata (`marketing.meta.title`). Also `apps/web/src/components/Logo/Logo.tsx:12,29`, which is used only by `AppHeader/MobileNavDrawer.tsx` (the signed-in app drawer), not by the homepage or guest header. Neither is a proof claim. |

## 2. T039a: fictional people and details in the four mockup screens (FR-007, US2-AS4)

Checked against `homepage-approved.html` (record screen line 384) and `phone-hero-options.html` (line 383), and by viewing the four exported PNGs in `apps/web/src/features/marketing/assets/`.

| Item | Where | Result |
|---|---|---|
| Record phone number | `patient-record.png`, "טלפון" row | PASS. The exported image shows `054-555-014`: 9 digits, while Israeli mobile numbers have 10, so it cannot be a real subscriber number. The approved mockup source has the same value (`homepage-approved.html:384`). |
| Other phone numbers | all four images, both mockup files | PASS. No other phone number or email address appears. The only digit sequences in the HTML besides `054-555-014` are CSS/SVG numeric fragments. |
| Patient and client names (יעל לוי, שרה מזרחי, רחל אדלר, דניאל כץ, עידו פרץ, הילה סבג, נועם ברק, מיכל אהרוני, תמר גולן, אבי שושן, ליאת מור) | `hero-calendar-week.png`, `hero-calendar-phone.png`, `patient-record.png`, `whatsapp-conversation.png` | PASS with the usual caveat. Common invented Hebrew names, no identifying detail; `marketing.demoNotice` states the names are not real. A coincidental match with a real person cannot be excluded for any common name. |
| Dates and times | calendar header "29 בנוב׳ – 3 בדצמ׳ 2026", Tuesday 1 Dec highlighted, Yael 12:15 tuina | PASS. 29 Nov 2026 is a Sunday and 1 Dec 2026 a Tuesday, so the week is internally consistent. The record ("הטיפול הבא: היום, 12:15"), the WhatsApp message ("מחר, יום ג׳, בשעה 12:15", sent 18:02, confirmed 18:20) and the calendar card (Yael, 12:15) agree. |
| Personal and clinical detail | `patient-record.png` | PASS as fictional: age 41, "מטופלת מאז מרץ 2025", main complaint "כאב בכתף ימין", tuina 4 of 6, points LI4/LI11/GB21/SI9, tongue "חיוורת, חיפוי דק", pulse "מתוח". Plausible for a shoulder complaint, not tied to a real person. No ID number, address or date of birth. |
| Practitioner avatar | calendar images | "נל" initials only; fictional. |

No mockup detail needs changing for FR-007. Images were not re-exported or edited. Product-fidelity findings about the same images (not FR-007) are in O2.

## 3. T040: traceability of capability, security and FAQ statements (FR-008c, SC-010)

Code is in `apps/api/src` unless stated. "Approved future" means one of the three owner-approved not-yet-available capabilities (FR-023): WhatsApp reminders, receipts, AI assistant. Current `dev` has no code for them (the Twilio/WhatsApp work and the 013 AI assistant exist only in git stashes).

### 3.1 `marketing.security`

| Statement (he, en in the same file) | Verdict | Code location |
|---|---|---|
| separation: the clinic's data is separate from every other clinic | TRUE | Tenant-scoped Prisma extension `common/tenant/tenant-prisma.ts` (`TENANT_MODELS`: Patient, Attachment, TreatmentType, Appointment, RecurrenceRule, AuditLog, SoapNote; injects and filters by `clinicId` from request-scoped `TenantContext`, `common/tenant/tenant.context.ts`, `tenant.interceptor.ts`). Services use `TENANT_PRISMA`. |
| signIn: password stored so it cannot be recovered (owner-corrected R16 line, see section 4) | TRUE | bcrypt hash, cost 12: `auth/auth.service.ts:19-31` (`hashPassword`, `verifyPassword`). Only `passwordHash` is stored. |
| signIn: account locks after several failed attempts | TRUE | `auth/auth.service.ts:19-20,110-127`: `MAX_FAILED_ATTEMPTS = 5`, lock window 15 minutes (`lockedAt`), counter reset on success. "Several" is accurate. |
| signIn: can also sign in with a Google account | TRUE, deployment-dependent | `auth/strategies/google.strategy.ts`, `auth/auth.controller.ts:166-172` (`GET /auth/google`). Works only when `GOOGLE_CLIENT_ID/SECRET/CALLBACK_URL` are set in the production environment (the strategy falls back to placeholder values). Confirm before launch (checklist item, not a copy issue). |
| documents: attached document opens through a link that expires within a short time | TRUE | Presigned URLs: view 60 s (`common/storage/storage.service.ts:20`, `createViewUrl`; `patients/patient.service.ts:260`), download 300 s (`storage.service.ts:12,152`). |
| documents: every view or download is logged | TRUE | `AuditService.recordAttachmentView/recordAttachmentDownload` (`common/audit/audit.service.ts`), called before the URL is minted at `patients/patient.service.ts:207` (download) and `:248` (view); a failed audit insert aborts the request. `AuditLog` model, actions `ATTACHMENT_VIEW` and `ATTACHMENT_DOWNLOAD` in `packages/db/prisma/schema.prisma:235-236`. |
| connection: everything between the browser and the system is encrypted in transit | TRUE, provided by hosting | Not enforced in application code. TLS comes from the Vercel front end (browser to web) and the same-origin `/api` proxy to Railway (CLAUDE.md section 8, `docs/adr/0001-cross-origin-session-architecture.md`); the API also sends `helmet()` headers (`main.ts:42`, includes HSTS). The claim holds only while `API_PROXY_TARGET` is an `https://` URL in production. See O4. |

### 3.2 `marketing.faq`

| Item | Verdict | Basis |
|---|---|---|
| audience (independent Chinese medicine practitioners, one-practitioner clinic, no front desk) | Positioning, not a code claim | Treatment types are user-defined (`TreatmentType`: name, duration, `colorHex`); nothing in the code restricts the product to this audience. Accepted as owner positioning; the four treatment names are labelled as examples. |
| install (browser, no installation, no updates) | TRUE | Next.js web app (`apps/web`). |
| hebrew (Hebrew default, RTL, English interface exists) | TRUE | `DEFAULT_LOCALE = 'he'` in `packages/shared/src/i18n/locales.ts`, `apps/web/src/i18n/routing.ts`; he.json and en.json; RTL logical properties (M7). |
| reminders (WhatsApp message before the appointment, patient confirms, calendar marked) | APPROVED FUTURE | Twilio/WhatsApp reminders: stashed work (project memory 009-C), not on `dev`. |
| assistant (answers from summaries and patient records, read-only) | APPROVED FUTURE | AI assistant: branch `013-ai-assistant` stashes, not on `dev`. "Read-only" is a design property that must stay true when it ships. |
| access: "רק אתם. קליניקות אחרות לא יכולות לראות את המידע שלכם..." | TRUE and OWNER-APPROVED (R16) | Other clinics: tenant extension (3.1 separation). Separate data and logged views/downloads: 3.1 documents. See section 4. |

### 3.3 `marketing.capabilities`

| Statement | Verdict | Code location |
|---|---|---|
| calendar: drag to move an appointment | TRUE | `PATCH /appointments/:id` (`appointments/appointment.controller.ts:49`); drag UI in `apps/web/src/features/calendar/components/CalendarView/CalendarView.tsx`, `app/[locale]/(app)/calendar/CalendarPageClient.tsx`. |
| calendar: recurring series | TRUE | `appointments/appointment.service.ts:92-99,184-189` (`RecurrenceRule`, `expandRRule`). |
| calendar: system will not allow two appointments at the same time | TRUE (per practitioner) | `assertNoConflict` at `appointment.service.ts:90,130,221-253`, returns 409 on overlap. The check is per practitioner, which matches a one-practitioner clinic. |
| records: contact details, reason for visit, treatment history, attached documents | TRUE | `Patient` (`mainComplaint`, `notes`, phone), `SoapNote`, `Attachment` in `packages/db/prisma/schema.prisma`; patient module. |
| records: search a patient by name from anywhere | TRUE | `patients/patient.service.ts:73` (`fullName contains`, insensitive); header search `apps/web/src/components/AppHeader/AppHeader.tsx`, `features/patients/components/PatientSearch/PatientSearch.tsx`. |
| summaries: tidy summary per treatment in SOAP format; all summaries kept in the patient record (reworded 2026-12-03, T065: the unverified "previous summary open on return" claim was removed) | TRUE | `soap-notes/*`, `packages/shared/src/schemas/soap-note.ts` (subjective, objective, assessment, plan). The removed "previous summary open on return" claim no longer needs verifying. |
| reminders (WhatsApp, patient confirms, calendar marked) | APPROVED FUTURE | as in 3.2. |
| receipts (issue at end of treatment, send to patient) | APPROVED FUTURE | No receipt code in `apps/api/src`. |
| assistant (ask in Hebrew, answers from the summaries, read-only) | APPROVED FUTURE | as in 3.2. |

Result for SC-010 and FR-008c: every statement traces to code or to an approved future capability. No certification, compliance standard, encryption-at-rest claim or policy is stated anywhere (checked all security and FAQ strings in both languages).

### 3.4 `marketing.types.lead` (added 2026-12-03, T065)

| Statement | Verdict | Code location |
|---|---|---|
| picking the treatment type for a new appointment sets its length for you | TRUE | `apps/web/src/features/appointments/components/AppointmentModal/AppointmentModal.tsx:114-119`: selecting a treatment type sets `durationMin` to the type's `defaultDurationMin`, in create mode only, which matches "for a new appointment". The earlier "booking takes two clicks" claim was removed as unverifiable. |

## 4. The two R16 lines (owner-approved 2026-12-02)

| Line | Current text | Status |
|---|---|---|
| Security "כניסה מוגנת" | "הסיסמה נשמרת בצורה שאי אפשר לשחזר" (en: "stored in a form that can't be recovered") | Corrected by the owner at the Phase B gate; matches the bcrypt hash at `auth/auth.service.ts:22-31`. Owner-approved, accurate. |
| FAQ "מי רואה את המידע של המטופלים שלי?" | "רק אתם. קליניקות אחרות לא יכולות לראות את המידע שלכם. ..." (en: "Only you. Other clinics can't see your data. ...") | Softened by the owner at the Phase B gate. The claim now concerns other clinics, which is enforced by the tenant extension. The service operator's technical access to the database is not denied by this wording; the owner accepted it. |

## 5. Owner questions (no change made)

- O1. None blocking for FR-021 to FR-024 and FR-008c.
- O2. Screen-versus-product fidelity (beyond FR-007; not covered by T040's statement scope). The exported images draw UI that does not exist in the product on `dev`: (a) `hero-calendar-week.png` has a Day / Week / **Month** toggle, but the calendar supports only day and week views (`apps/web/src/features/calendar`); (b) `patient-record.png` shows a "מרשמי צמחים" (herbal prescriptions) tab and structured "נקודות בטיפול האחרון" (points) and "אבחון" (tongue, pulse) cards, while the data model has only `mainComplaint`, `notes`, SOAP text and attachments (no herbal prescription, points, tongue or pulse fields); the same items are claimed in `marketing.record.lead` ("הנקודות שנבחרו, אבחון לשון ודופק, מרשמי צמחים"). Herbal prescriptions are not one of the three approved future capabilities (FR-023); points and tongue/pulse could be written inside SOAP text but are not structured. Options: owner accepts them as illustrative, or the record lead copy and images are revised. I did not change copy or images, as instructed.
- O3. The record and calendar images also show top-nav items "תזכורות" and "קבלות", which map to approved-future capabilities (reminders, receipts), so they are within FR-023.
- O4. Before launch, confirm in production: `GOOGLE_*` env vars are set (Google sign-in claim) and `API_PROXY_TARGET` is `https://` (encryption-in-transit claim).

## 6. Changes made

None to `he.json`, `en.json`, images or `apps/api` at the time of the audit (2026-12-02). Only this file was written, and `tasks.md` was updated (T039, T039a, T040).

2026-12-03 (T065): the owner reworded `marketing.types.lead` and `marketing.capabilities.items.summaries.body` in `he.json` and `en.json`; this file gained the §3.4 row and a changed summaries row in §3.3, and `english-copy-for-approval.md` was updated to match.
