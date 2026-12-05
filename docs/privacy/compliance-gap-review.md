# ClinicManager — Patient-Data Compliance Gap Review

**Prepared:** 2026-12-02 · **Purpose:** technical input for a conversation with a privacy lawyer.

> **This is a technical inventory, not legal advice.** It describes what the code in this
> repository does today, with file references, and lists open questions. Mapping it onto the
> Protection of Privacy Law, 5741-1981 and the Protection of Privacy Regulations (Data
> Security), 5777-2017 is for counsel. Regulation numbers below follow common summaries and
> should be confirmed by the lawyer.

## Scope and method

- Read-only review of the `014-homepage-redesign` working tree (same code as `dev` for
  everything outside the homepage), plus two pieces of work that are **not deployed / not on
  `dev`**, reviewed because they would change the third-party picture:
  - **AI assistant (feature 013)** — branch `013-ai-assistant`, not merged into `dev`
    (`git merge-base --is-ancestor 013-ai-assistant dev` → false). Cited as
    `013-ai-assistant:<path>`.
  - **WhatsApp reminders via Twilio (009-C)** — exists only in git stashes `stash@{2}` and
    `stash@{3}`; never committed. Cited as `stash@{3}:<path>`.
- Production configuration (Railway/Vercel/Cloudflare dashboards, regions, backup settings,
  who holds credentials) is **not in the repo** and was not inspected. Every statement about
  production below is either from code/config in the repo or marked as "unverified".

### What patient data the system holds

From `packages/db/prisma/schema.prisma`:

| Model | Sensitive fields | Lines |
|---|---|---|
| `Patient` | `fullName`, `phoneE164`, `email`, `dateOfBirth`, `mainComplaint`, free-text `notes` | 107–126 |
| `SoapNote` | `subjective`, `objective`, `assessment`, `plan` (the treatment summary / diagnosis) | 211–230 |
| `Appointment` | dates, treatment type, free-text `notes`, status (incl. no-show) | 183–207 |
| `Attachment` | file name, MIME type, size, `storageKey` — the file itself lives in object storage | 128–142 |
| `AuditLog` | who accessed which attachment, IP, user-agent | 239–256 |

No Israeli ID number (ת.ז.) field exists today. Every clinical field is stored as plain
`String` — there is no field-level encryption anywhere in the schema.

---

## 1. Third parties that receive or store patient data

| # | Party | Role | What it gets | Status | Evidence |
|---|---|---|---|---|---|
| 1 | **Railway** | Hosts `apps/api` and (per the owner's description) Postgres | Everything: the full database, plus all API traffic in clear text after TLS termination | Live | `docs/adr/0001-cross-origin-session-architecture.md:12`; `.env.example:68-71` (`API_PROXY_TARGET` "the Railway API URL"). DB host itself is not named in the repo — **unverified** |
| 2 | **Vercel** | Hosts `apps/web`; proxies every `/api/*` call to Railway | All API requests and responses pass through Vercel's servers (patient lists, SOAP notes, etc.) | Live | `docs/adr/0001-cross-origin-session-architecture.md:11,54-58`; `apps/web/next.config.mjs:74-80` (rewrite `/api/:path*` → `API_PROXY_TARGET`) |
| 3 | **Cloudflare R2** | S3-compatible object storage for patient attachments | Uploaded files (scans, test results, images). Browser uploads/downloads go directly to R2 via presigned URLs | Live | `.env.example:53` ("Cloudflare R2 in prod"); `apps/api/src/common/storage/storage.service.ts:29-34`; `packages/utils/src/storage/presignS3Url.ts:79-83` |
| 4 | **Sentry** | Error monitoring for API (Node), web server, web edge and browser | Stack traces, request URLs and headers, breadcrumbs. Web and API apply the same policy: bodies, cookies, query strings and all but allow-listed headers are stripped (see §2.7) | Live when `SENTRY_DSN` set (web server/edge loaded via `apps/web/src/instrumentation.ts`) | `apps/api/src/instrument.ts`; `apps/web/src/instrumentation.ts`, `apps/web/src/instrumentation-client.ts`, `apps/web/src/sentry.server.config.ts`, `apps/web/src/sentry.edge.config.ts`, `apps/web/src/lib/sentry/privacy.ts`; `apps/api/src/common/filters/all-exceptions.filter.ts:86-89` |
| 5 | **Google (OAuth)** | Practitioner sign-in | Practitioner identity only — no patient data | Live | `.env.example:79-82`; `docs/adr/0001-cross-origin-session-architecture.md:110-118` |
| 6 | **Resend** | Transactional email | Practitioner password-reset emails — no patient data in current code | Live | `.env.example:85`; `apps/api/src/mailer/mailer.service.ts:3,25` |
| 7 | **Anthropic (Claude API)** | LLM behind the AI assistant | The practitioner's questions plus tool results, which include **SOAP-note text and patient summaries**. Name, phone, email and date of birth are replaced by tokens first; **clinical content is sent as-is** | Not on `dev` (013 branch), off by default | `013-ai-assistant:apps/api/src/ai-assistant/llm/llm-client.ts:1,86-90`; `013-ai-assistant:.env.example:71-82`; redaction kinds `013-ai-assistant:packages/utils/src/redaction/types.ts:20` (`NAME`/`PHONE`/`EMAIL`/`DOB` only) |
| 8 | **Voyage AI** | Embeddings for semantic search over notes | Chunks of SOAP notes and patient profiles, same redaction as above | Not on `dev` (013 branch) | `013-ai-assistant:apps/api/src/ai-assistant/embeddings/embeddings.provider.ts:18-19,49-56` (`https://api.voyageai.com/v1/embeddings`); redaction before embed `013-ai-assistant:apps/api/src/ai-assistant/embeddings/note-embedding.service.ts:46-54` |
| 9 | **Twilio + Meta (WhatsApp)** | Appointment reminders | Patient phone number, first name, clinic name, appointment date/time; inbound replies stored with full webhook payload | Stash only, never committed | `stash@{3}:packages/utils/src/notifications/reminderTemplate.ts:15-27`; `WhatsAppMessage` / `WebhookEvent` models in the stash's `schema.prisma`; env vars already in `.env.example:42-46` |
| 10 | **Morning (Green Invoice)** | Receipts/invoices | Would receive patient name and treatment/price on each receipt | **No code in the repo** — env vars only | `.env.example:48-51`; `grep -ri greeninvoice apps packages` finds nothing |
| 11 | **GitHub** | Source hosting and CI | No patient data expected; CI uses a throwaway test DB | Live | `.github/workflows/ci.yml` |

Notes for the lawyer:

- **Embedding vectors are derived from clinical text.** On the 013 branch they are stored in
  Postgres (`013-ai-assistant:packages/db/prisma/schema.prisma:276-292`, `vector(1024)`).
  Whether a vector is "information about a person's medical condition" is a legal question.
- **AI chat history is stored un-redacted** in `AiMessage.content`
  (`013-ai-assistant:packages/db/prisma/schema.prisma:313-327`, comment "Content is stored
  rehydrated (real identifiers)"), pruned after 90 days by default
  (`013-ai-assistant:.env.example:80`).
- **Hosting regions are unknown from the repo.** Railway, Vercel and Sentry default to US/EU
  regions; R2 is region-flexible. None of this is pinned in code. Every one of rows 1–4 and
  7–9 is likely a cross-border transfer out of Israel.
- **A single shared Twilio sender** is planned for all clinics (stash schema comment
  "The platform sends from a single shared Twilio WhatsApp number"), so the operator, not
  the clinic, would be the Twilio/Meta account holder.

---

## 2. Protections that exist today

### 2.1 Tenant isolation (clinic ↔ clinic)

- Every request runs inside an `AsyncLocalStorage` store carrying the caller's `clinicId`;
  reading it outside a request throws — `apps/api/src/common/tenant/tenant.context.ts:15-31`.
- A Prisma client extension injects `clinicId` into every create/read/update/delete on
  `Patient`, `Attachment`, `TreatmentType`, `Appointment`, `RecurrenceRule`, `AuditLog`,
  `SoapNote` — `apps/api/src/common/tenant/tenant-prisma.ts:11-19,50-78,85-97`.
- Soft-deleted patients/appointments are hidden from reads by the same extension —
  `tenant-prisma.ts:22,73-75`.
- Limits: services that inject the raw `PrismaService` bypass the extension —
  `apps/api/src/auth/auth.service.ts:46` (users/tokens, not patient data),
  `apps/api/src/maintenance/refresh-token-pruning.service.ts:12`,
  `apps/api/src/test-utilities/test-utilities.service.ts:22` (only mounted when
  `NODE_ENV === 'test'`, `apps/api/src/app.module.ts:83`). On the 013 branch, vector search
  uses `$queryRaw`, which also bypasses it and passes `clinicId` by hand
  (`013-ai-assistant:packages/db/prisma/schema.prisma:274-275`).
- This isolates clinics **from each other**. It does nothing against the operator (anyone
  with `DATABASE_URL` sees every clinic).

### 2.2 Authentication

- Passwords hashed with bcrypt, cost 12 — `apps/api/src/auth/auth.service.ts:18,22-30`.
- Lockout after 5 failed attempts for 15 minutes — `auth.service.ts:19-20,112-133`.
- Refresh tokens stored only as hashes, rotated, with reuse detection —
  `packages/db/prisma/schema.prisma:72-89`. Password-reset tokens stored as SHA-256 hashes,
  single-use, time-limited — `schema.prisma:91-103`.
- Rate limiting in production (100 req/min default, stricter per-route on auth) —
  `apps/api/src/app.module.ts:53-72`.
- Gaps: no MFA; one role (`PRACTITIONER`) per clinic in practice. A `SYSTEM_ADMIN` role is
  declared (`schema.prisma:67-70`) but unused anywhere in `apps/api/src`.

### 2.3 Short-lived document links

- Presigned R2 URLs: upload 15 min, download 5 min, inline view 60 s —
  `apps/api/src/common/storage/storage.service.ts:8-20`.
- The file bytes never pass through the API; the API only signs URLs after a tenant-scoped
  lookup.

### 2.4 Access audit for documents

- `AuditLog` table, append-only by convention, survives deletion of the target
  (`schema.prisma:232-256`).
- Attachment view and download are logged **before** the URL is returned, and a failed audit
  write aborts the request — `apps/api/src/common/audit/audit.service.ts:6-19,48-60,73`;
  call sites `apps/api/src/patients/patient.service.ts:207,248`.
- On the 013 branch, AI tool calls that read patient data add an `AI_DATA_ACCESS` action —
  `013-ai-assistant:apps/api/src/common/audit/audit.service.ts:86`,
  `013-ai-assistant:packages/db/prisma/schema.prisma:240-243`.

### 2.5 Transport security and headers

- Web: HSTS (2 years, preload), `X-Frame-Options: DENY`, `nosniff`, strict referrer policy,
  permissions policy — `apps/web/next.config.mjs:32-39`. CSP is **report-only** —
  `next.config.mjs:41-61`.
- API: `helmet()` defaults — `apps/api/src/main.ts:42`. Swagger disabled in production —
  `main.ts:50-59`.
- Browser talks only to the web origin; cookies `sameSite: lax`, `secure` in production —
  `docs/adr/0001-cross-origin-session-architecture.md`.
- The Vercel → Railway hop is HTTPS to a public Railway URL; there is no private network or
  mutual auth between them (ADR lines 54-58, 82).

### 2.6 Log redaction

- pino redacts `authorization`, cookies, `referer`, `set-cookie`, and any `password` /
  `accessToken` / `refreshToken` field — `apps/api/src/logger/pino.config.ts:8-20`, wired in
  `apps/api/src/app.module.ts:41-54`.
- Request bodies are not logged by pino-http by default, so SOAP-note text should not reach
  logs. Patient search sends the name/phone as a query string (`GET /patients?q=…` —
  `apps/api/src/patients/patient.controller.ts:38-39`,
  `packages/shared/src/schemas/patient.ts:45-46`). Since 2026-12-05 the pino `req` serializer
  logs the path without its query string and drops the parsed query
  (`apps/api/src/logger/pino.config.ts:28-35`), and `referer` is redacted because same-origin
  calls through the web proxy send the page URL in it. Before that, names typed into search
  landed in Railway logs.
- Unhandled exceptions and Prisma errors are logged with the full error object —
  `apps/api/src/common/filters/all-exceptions.filter.ts:73-85`. Prisma error metadata can
  include field values (e.g. a unique-constraint value).

### 2.7 Sentry scrubbing

- Web (browser, server and edge) share one policy — `apps/web/src/lib/sentry/privacy.ts`:
  `dataCollection` turns off user info, cookies, request/response bodies, URL query params,
  database query data and stack-frame variables, and keeps only the `user-agent`,
  `content-type` and `accept-language` request headers. `beforeSend` also drops
  `request.data`, cookies and query strings and re-applies the header allow-list;
  `beforeBreadcrumb` strips query strings from fetch/xhr/navigation breadcrumb URLs
  (patient search `?q=`, password-reset `?token=`).
- Before 2026-12-04 the web server and edge configs were never loaded (no
  `instrumentation.ts`), so server-side web errors were not reported at all.
- API — `apps/api/src/instrument.ts`, imported first by `main.ts` so instrumentation wraps
  every module — applies the same policy since 2026-12-05. `dataCollection` sets every
  category explicitly (also GraphQL and gen-AI data off). `beforeSend` and
  `beforeSendTransaction` keep only the request URL without its query string, the method and
  the allow-listed headers; `beforeBreadcrumb` drops console breadcrumbs and strips query
  strings from outgoing-request breadcrumbs (including signed storage URLs). The helpers are
  shared and unit-tested in `packages/utils/src/privacy/`. The exception filter's
  `Sentry.captureException` (`apps/api/src/common/filters/all-exceptions.filter.ts:86-89`)
  goes through the same hooks. Verified against a local capture server with a throwing
  request carrying `?q=<name>&token=<secret>`, a `refresh_token` cookie, an `Authorization`
  header and a `Referer` with `?q=`: none appeared in the error or transaction envelopes;
  before the change all of them did.
- Traces sampled at 10% on all four (`tracesSampleRate: 0.1`).

### 2.8 Data pruning

- Only **refresh tokens** are pruned (daily, 30 days after expiry/revocation) —
  `apps/api/src/maintenance/refresh-token-pruning.service.ts:6,14-23`.
- On the 013 branch, AI conversations are pruned after 90 days
  (`013-ai-assistant:apps/api/src/maintenance/ai-conversation-retention.service.ts`).
- **Patient data is never hard-deleted.** "Delete patient" sets `deletedAt`
  (`apps/api/src/patients/patient.service.ts:127-129`); the row, SOAP notes and R2 files
  remain. There is no retention policy, no clinic off-boarding/export, and no purge job.

### 2.9 Dev/test separation

- E2E tests must use a separate DB whose name ends in `_test` —
  `.env.example:13-17`.
- Seed data is synthetic and the seed is documented as "never run in production" —
  `packages/db/prisma/seed.ts:1-7`.
- Test-only endpoints are mounted only when `NODE_ENV === 'test'` —
  `apps/api/src/app.module.ts:83`; `apps/api/src/test-utilities/test-utilities.controller.ts:14-15`.
- Supply-chain: Dependabot + `pnpm audit` in CI (non-blocking) — `docs/runbooks/security.md:12-24`.

---

## 3. Gaps against the Data Security Regulations (technical view)

Severity is a technical judgement of exposure, not a legal classification.

### G1 — No application-level encryption of clinical data (High)

- **Today:** SOAP notes, `mainComplaint`, patient `notes`, appointment `notes` are plain
  text columns (`packages/db/prisma/schema.prisma:107-126,183-230`). Attachments in R2 rely
  on the provider's storage encryption only. The only application-level encryption planned
  is for **provider secrets** (`INVOICE_KMS_KEY`, `NOTIFICATION_KMS_KEY`,
  `.env.example:38-40`), not patient data.
- **Why host encryption is not enough:** Railway/R2 disk encryption protects against stolen
  disks. Anyone holding `DATABASE_URL` or the R2 keys — the operator, a Railway support
  engineer with access, an attacker with a leaked env var, or a backup reader — reads plain
  text.
- **What field encryption would break or change:**
  - Patient search uses `ILIKE`-style `contains` on `fullName` and `phoneE164`
    (`apps/api/src/patients/patient.service.ts:73`). If names/phones are encrypted this needs
    blind indexes or a search token scheme; partial-name search gets much harder. Encrypting
    only clinical free text (SOAP fields, notes) avoids this.
  - AI embeddings (013) are computed from note text; encrypting the source column is fine
    (the API decrypts before embedding), but the vectors themselves stay unencrypted and
    are still derived from clinical content. Semantic search requires unencrypted vectors.
  - Any future reporting, full-text search, or SQL-level analytics over notes.
  - Key management: where keys live (Railway env vars are readable by the operator, so
    per-clinic keys in a KMS would be needed for encryption to actually limit operator
    access).
- **Practical middle ground to discuss:** encrypt SOAP fields + notes + attachments with
  per-clinic data keys wrapped by a KMS, leave name/phone searchable, and log every
  decryption. This does not stop a determined operator who controls the running API, but it
  stops casual DB reads, DB dumps and backups from exposing clinical text.

### G2 — No audit of operator / production database access (High)

- Nothing in the repo records who connects to the production database, R2 bucket, Railway
  shell, or Vercel/Railway logs. Operator access is all-or-nothing via shared credentials
  (`DATABASE_URL`, `STORAGE_ACCESS_KEY`/`SECRET_KEY` — `.env.example:11,53-66`).
- No break-glass procedure, no named individual accounts on the DB, no review of access.
- Whether Railway offers connection/audit logs for its Postgres was not checked.

### G3 — No access log for viewing patient records (Medium-High)

- Only attachment view/download is audited (`AuditAction` enum has exactly
  `ATTACHMENT_VIEW`, `ATTACHMENT_DOWNLOAD` — `schema.prisma:234-237`).
- Not audited: opening a patient (`GET /patients/:id`,
  `apps/api/src/patients/patient.controller.ts:43`), listing/searching patients (`:38`),
  reading SOAP notes (`apps/api/src/soap-notes/soap-note.controller.ts:18,23`), creating or
  editing SOAP notes (`:28,38`), deleting a patient (`patient.controller.ts:59`).
- SOAP-note edits overwrite in place (`PATCH soap-notes/:id`) with no version history, so a
  changed clinical record cannot be reconstructed.
- No login/logout/failed-login audit trail beyond the lockout counter on `User`
  (`schema.prisma:59-60`).
- For solo-practitioner clinics the "who viewed it" question is usually trivial, but the
  log is still the main evidence after a breach or a dispute.

### G4 — No data-processing agreement or customer-facing privacy terms (High, non-code)

- No DPA / outsourcing agreement template, terms of service, or privacy policy exists in the
  repo (`docs/` contains only `adr/` and `runbooks/`; no privacy/terms route found in
  `apps/web/src/app`).
- Under the regulations' outsourcing provisions (Regulation 15 per the owner's summary),
  each clinic (the database owner) would need a written agreement with ClinicManager (the
  processor) covering purpose, security measures, sub-processors (§1 table), confidentiality,
  return/deletion at end of contract, and reporting.

### G5 — Production data in dev/test (Low today, process gap)

- The code keeps test and dev on synthetic data (§2.9), and the AI eval stashes
  (`stash@{0}`, `stash@{1}`, "embedding cache and seed manifest JSONs") appear to be built
  from seed data — **not verified**.
- There is no written rule forbidding copying production data to a laptop, no tooling for
  anonymised snapshots, and the owner's local Postgres (`clinic`, `clinic_test`) is a
  general-purpose DB on a personal machine. Worth a one-line policy: "production data never
  leaves production; debugging uses synthetic data".

### G6 — Breach-notification readiness (Medium-High)

- No incident-response runbook (`docs/runbooks/` has only `security.md` — supply chain — and
  `uptime.md`).
- No way to answer "which patients/clinics were affected" beyond the attachment audit log:
  no record-view log (G3), no operator access log (G2), Railway logs retention unknown.
- No contact list for clinics, no notification template, no defined timeline.
- Backups: existence, retention, encryption and restore testing for Railway Postgres and R2
  are not documented in the repo — **unverified**.

### G7 — Other findings worth fixing

| Finding | Evidence | Note |
|---|---|---|
| ~~Patient names in URLs → logs/Sentry~~ (fixed 2026-12-05) | `patient.controller.ts:38-39`, `patient.ts:45-46` | Web and API Sentry strip query strings; the API pino serializer logs paths without them and redacts `referer` (§2.6, §2.7). Search still uses `GET ?q=`, so any new log sink or proxy must strip query strings too |
| ~~API Sentry config keeps cookies, URLs and breadcrumbs~~ (fixed 2026-12-05) | `apps/api/src/instrument.ts` | Same policy as the web app (§2.7) |
| CSP still report-only | `next.config.mjs:41-61` | Planned flip in 009-D |
| No MFA for practitioners | `auth.service.ts` | Common expectation for health data at higher security levels |
| No hard delete / retention policy / clinic export | `patient.service.ts:127-129` | Needed for end-of-contract deletion under a DPA and for data-subject requests |
| Exception filter logs full Prisma errors | `all-exceptions.filter.ts:73-85` | May include field values |
| AI (013) sends clinical text abroad; redaction covers identifiers only | `013-ai-assistant:packages/utils/src/redaction/types.ts:20` | Free-text notes can still contain names of relatives, places, ID numbers; the redaction is identifier-matching, not de-identification |
| `pnpm audit` gate is non-blocking | `docs/runbooks/security.md:22-24` | Planned for 009-D |

---

## 4. Questions for the lawyer

**Classification and security level**

1. Under the Data Security Regulations, is each solo clinic a separate "database owner" with
   ClinicManager as the processor ("holder"), or does a multi-clinic SaaS create one
   database of ClinicManager's own? Does that change the required security level (basic /
   medium / high), given that each clinic is one practitioner but the platform aggregates
   many clinics' medical data?
2. Does the platform need to register a database, appoint a security officer, or keep a
   security procedures document of its own?
3. Is Chinese-medicine treatment data (SOAP notes, complaints, tongue/pulse findings)
   "information about a person's medical condition" for these purposes? (Assumed yes.)

**Outsourcing / DPA (Regulation 15)**

4. What must the clinic-to-ClinicManager agreement contain, and can it be click-through at
   signup, or must it be signed?
5. Must each sub-processor in §1 (Railway, Vercel, Cloudflare, Sentry, and if launched
   Anthropic, Voyage, Twilio/Meta, Morning) be named, and must clinics be notified of
   changes?
6. What periodic reporting/audit obligations does the processor owe the clinic?

**Operator access and encryption**

7. Is operator technical access to the database acceptable with need-to-know controls and
   logging alone, or is application-level encryption (G1) expected at the applicable
   security level?
8. What operator-access logging (G2) would satisfy the regulations, and for how long must
   access and record-view logs (G3) be kept?

**Cross-border transfer**

9. Are transfers to US/EU hosts (Railway, Vercel, Sentry, R2) permitted under the Transfer of
   Data Abroad regulations, and on which ground (consent, EU adequacy, contractual)?
10. For the AI assistant: is sending de-identified-by-token clinical text to Anthropic and
    Voyage a transfer of personal medical data? Does it need explicit clinic opt-in,
    patient consent, or a zero-retention agreement with the providers?
11. For WhatsApp reminders: does sending first name + clinic + appointment time through
    Twilio/Meta reveal health information (the fact of treatment), and what consent is
    needed?

**Breach readiness**

12. What counts as a "serious security incident" for a platform of this size, who notifies
    the Privacy Protection Authority — the clinic or ClinicManager — and on what timeline?
13. What must the platform be able to produce after an incident (affected patients,
    access logs)?

**Retention and deletion**

14. How long must clinical records be kept (Patients' Rights Law obligations, if they apply
    to non-physician practitioners), and what happens to them when a clinic cancels?
15. Must "delete patient" be a real deletion, and how does that interact with retention?

**Public promises**

16. What may the homepage and privacy policy say about security ("encrypted", "secure",
    "HIPAA-grade", "data stays in Israel") given the current state in §2–§3?
17. Does the product need its own privacy policy for practitioners, plus a template privacy
    notice clinics can give their patients?
