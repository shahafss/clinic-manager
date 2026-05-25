# Feature Specification: Clinic Management Platform

**Feature Branch**: `001-clinic-management-platform`

**Created**: 2026-05-18

**Status**: Draft

**Input**: User description: "Product Requirements Document (PRD) for a Clinic Management Web Application — an all-in-one SaaS platform for independent clinic practitioners covering a public marketing site, appointment scheduling on an interactive calendar, a patient mini-CRM with SOAP notes, automated two-way WhatsApp reminders, and invoicing integration with external accounting software."

## User Scenarios & Testing _(mandatory)_

### User Story 1 - Schedule and Manage Appointments (Priority: P1)

A practitioner organizes their working week on an interactive calendar. They create new
appointments, move them by dragging to a different time, adjust their duration, set up
recurring sessions, and cancel appointments when plans change. When booking for someone who
is not yet on file, they add the new patient inline without leaving the booking flow.

**Why this priority**: Appointment scheduling is the central daily activity of a clinic and
the primary reason a practitioner adopts the product. It delivers standalone value even
before any other capability exists.

**Independent Test**: With an authenticated practitioner account and at least one treatment
type defined, create a one-off appointment and a recurring appointment, drag one to a new
time, change a duration, and cancel one — then confirm the weekly and daily calendar views
reflect every change.

**Acceptance Scenarios**:

1. **Given** the practitioner is on the calendar, **When** they start "New Appointment", choose "Create New Patient", fill in the patient's details and save, **Then** the new patient is automatically selected in the appointment form.
2. **Given** a patient is selected and a treatment type is chosen, **When** the practitioner saves the appointment, **Then** a color-coded block appears on the calendar at the chosen time with the treatment type's default duration.
3. **Given** an existing appointment, **When** the practitioner drags it to a different time slot or resizes it, **Then** the appointment's scheduled time or duration updates and the block reflects the change.
4. **Given** the practitioner creates a recurring weekly appointment, **Then** an appointment block appears in each recurring week, and a single occurrence can be rescheduled or cancelled without affecting the rest of the series.
5. **Given** an appointment exists, **When** the practitioner cancels it, **Then** its status changes to Cancelled and it is visually distinguished on the calendar.
6. **Given** appointments with different statuses, **Then** each block displays a status tag (Scheduled, Confirmed, Completed, Cancelled, No-Show) and a color tied to its treatment type.

---

### User Story 2 - Maintain Patient Records (Mini-CRM) (Priority: P2)

A practitioner keeps a searchable directory of all clinic patients, opens any patient's
profile to review personal details and full appointment history, records SOAP treatment
notes after sessions, and attaches medical documents or images to the profile.

**Why this priority**: Patient records turn the calendar into a clinical system of record;
SOAP notes and history are essential for continuity of care. The product can still demo
core value with scheduling alone, so this follows P1.

**Independent Test**: Create several patients, search the directory by name and by phone,
open a profile, add a SOAP note, and attach a file — then confirm all data persists and
search returns the correct matches.

**Acceptance Scenarios**:

1. **Given** patients exist in the clinic, **When** the practitioner searches by partial name or phone number, **Then** the directory returns the matching patients.
2. **Given** a patient profile is open, **Then** it displays the patient's personal details and a chronological history of their appointments.
3. **Given** an appointment or patient profile, **When** the practitioner writes a SOAP note (Subjective, Objective, Assessment, Plan) and saves, **Then** the note is stored and visible on the patient's profile.
4. **Given** a patient profile, **When** the practitioner uploads a document or image, **Then** the attachment appears on the profile and can be retrieved later.
5. **Given** a patient created inline during appointment booking, **Then** that patient also appears in the patient directory.

---

### User Story 3 - Automated WhatsApp Reminders & Two-Way Confirmation (Priority: P3)

The system automatically sends each patient a WhatsApp reminder 24 hours before their
appointment. The patient can reply to confirm attendance, and the appointment's status
updates automatically on the practitioner's calendar without any manual action.

**Why this priority**: Automated reminders reduce no-shows — a major source of lost revenue —
but the clinic can still operate by contacting patients manually, so this follows the core
record-keeping stories.

**Independent Test**: Schedule an appointment roughly 24 hours out, run the reminder cycle,
and confirm the reminder is recorded as sent; then simulate a confirming patient reply and
confirm the appointment's status changes to Confirmed on the calendar.

**Acceptance Scenarios**:

1. **Given** an appointment scheduled approximately 24 hours away, **When** the reminder cycle runs, **Then** a WhatsApp reminder is sent to the patient and the appointment's reminder state is recorded as Sent.
2. **Given** a reminder has been sent, **When** the patient replies with a confirmation, **Then** the appointment status changes to Confirmed.
3. **Given** a patient has confirmed, **Then** the practitioner sees the appointment's confirmed status reflected on the calendar.
4. **Given** a patient replies with text that is not a recognized confirmation, **Then** the appointment status is left unchanged and the reply is still recorded.
5. **Given** the same inbound reply is received more than once, **Then** the appointment status transition happens only once.

---

### User Story 4 - Generate Invoices and Receipts (Priority: P4)

From an appointment or a patient profile, the practitioner generates a receipt. The receipt
is issued through the clinic's external accounting software, and the practitioner receives a
link to the issued document.

**Why this priority**: Receipt generation completes the daily routine and removes manual
bookkeeping, but it is the final link in the chain and depends on appointments and patients
already existing.

**Independent Test**: From a completed appointment, trigger receipt generation, and confirm
a receipt record is created with an amount and a link to the externally issued document.

**Acceptance Scenarios**:

1. **Given** an appointment, **When** the practitioner chooses "Generate Receipt", **Then** a receipt is issued through the external accounting software and a link to it is returned.
2. **Given** a patient profile, **When** the practitioner generates a receipt, **Then** the same issuing flow is available outside the calendar.
3. **Given** a treatment type with a default price, **When** the practitioner starts receipt generation, **Then** the amount is pre-filled from that price and remains editable before issuing.
4. **Given** the external accounting software is unavailable or rejects the request, **Then** the practitioner sees a clear error and no partial receipt is recorded.

---

### User Story 5 - Public Marketing Site & Account Access (Priority: P5)

A visitor browses a public homepage with marketing copy, feature highlights, and pricing
plans, then signs up for an account or logs in to reach their clinic dashboard.

**Why this priority**: A public site and account access are required to acquire and admit
users, but they are table-stakes rather than the product's differentiating value.

**Independent Test**: Load the homepage as an unauthenticated visitor, view the pricing
plans, sign up for a new account and land on the dashboard, then log out and log back in.

**Acceptance Scenarios**:

1. **Given** an unauthenticated visitor, **When** they open the homepage, **Then** they see marketing copy, feature highlights, and pricing plans.
2. **Given** a visitor on the sign-up page, **When** they register with valid details, **Then** an account and an associated clinic workspace are created and they reach the dashboard.
3. **Given** a registered practitioner, **When** they log in with valid credentials, **Then** they are authenticated and reach their dashboard.
4. **Given** an unauthenticated user, **When** they attempt to open a dashboard page directly, **Then** they are redirected to log in.

---

### User Story 6 - System Admin Platform Oversight (Priority: P6)

A System Admin accesses an internal-only area to oversee the SaaS platform: viewing
registered clinics and monitoring platform-level information and global settings.

**Why this priority**: Platform oversight is an operational necessity for running the SaaS
but is invisible to end customers, so it is the lowest-priority slice.

**Independent Test**: Log in as a System Admin and view the list of registered clinics, then
confirm that a Practitioner-role account cannot reach the admin area.

**Acceptance Scenarios**:

1. **Given** a System Admin, **When** they open the admin area, **Then** they see the list of registered clinics and platform-level information.
2. **Given** a Practitioner-role account, **When** they attempt to access the admin area, **Then** access is denied.

---

### Edge Cases

- A practitioner books a new appointment that overlaps an existing one for the same practitioner (double-booking).
- An appointment is rescheduled to a time in the past, or spans across a day boundary.
- A single occurrence of a recurring series is edited or cancelled versus editing the whole series.
- Patient search is run with an empty query, a partial match, or against duplicate patient names.
- A patient is removed while they still have appointment history and SOAP notes.
- A file attachment exceeds the allowed size or uses an unsupported file type.
- A reminder cannot be sent because the patient has no phone number on file, or the messaging service fails.
- A patient confirmation reply arrives after the appointment has already passed.
- Receipt generation is attempted before the clinic has configured its accounting integration.
- A user attempts to view or modify another clinic's patients, appointments, or invoices.
- A practitioner opens the secure attachment viewer, leaves it open past the 60-second
  presigned-URL TTL, and the underlying URL stops working — the already-rendered file
  remains visible because the bytes were fetched into memory before expiry.
- A practitioner closes the attachment viewer modal — the in-memory `Blob` MUST be released
  and the corresponding `blob:` object URL MUST be revoked so the bytes do not linger.
- A user requests to view an attachment that belongs to another clinic — the request is
  rejected (404) AND no audit-log entry is written under the requesting clinic.

## Requirements _(mandatory)_

### Functional Requirements

**Accounts, Roles & Data Isolation**

- **FR-001**: System MUST allow a visitor to register a new practitioner account, creating an associated clinic workspace in the same step.
- **FR-002**: System MUST authenticate users with an email address and password and maintain an authenticated session.
- **FR-003**: System MUST provide a password reset flow for users who cannot log in.
- **FR-004**: System MUST support three roles — Visitor, Practitioner, and System Admin — and grant access to features based on the user's role.
- **FR-005**: System MUST isolate each clinic's data so that a practitioner can only view or modify records belonging to their own clinic.

**Public Marketing Site**

- **FR-006**: System MUST present a publicly accessible homepage containing marketing copy, feature highlights, and pricing plans.
- **FR-007**: System MUST allow public marketing pages without authentication while requiring authentication for all dashboard pages.

**Calendar & Appointments**

- **FR-008**: Practitioners MUST be able to view their appointments in both weekly and daily calendar views.
- **FR-009**: Practitioners MUST be able to create, update, reschedule, and cancel appointments.
- **FR-010**: System MUST support rescheduling and duration changes via drag-and-drop and resizing on the calendar.
- **FR-011**: System MUST support recurring appointments and MUST allow an individual occurrence to be modified or cancelled independently of the rest of the series.
- **FR-012**: System MUST default an appointment's duration from the selected treatment type while allowing the practitioner to edit it.
- **FR-013**: System MUST display appointments color-coded by treatment type and labeled with a status tag (Scheduled, Confirmed, Completed, Cancelled, No-Show).
- **FR-014**: Practitioners MUST be able to define and manage treatment types, including a name, default duration, color, and optional default price.
- **FR-015**: During appointment creation, practitioners MUST be able to create a new patient inline and have that patient automatically selected for the appointment.
- **FR-016**: System MUST detect when a new or rescheduled appointment overlaps an existing appointment for the same practitioner and warn the practitioner before saving.

**Patient Records (Mini-CRM)**

- **FR-017**: Practitioners MUST be able to view a directory of all clinic patients that is searchable by name and by phone number.
- **FR-018**: System MUST store each patient's personal details, including name, phone number, and email address.
- **FR-019**: System MUST display each patient's appointment history on their profile.
- **FR-020**: Practitioners MUST be able to record SOAP notes (Subjective, Objective, Assessment, Plan) associated with a patient and, where applicable, a specific appointment.
- **FR-021**: Practitioners MUST be able to attach files such as medical documents and images to a patient profile and retrieve them later.
- **FR-022**: System MUST validate file attachments for permitted file type and maximum size.
- **FR-023**: System MUST preserve a patient's clinical history when the patient is removed, rather than permanently erasing their records.

**Automated WhatsApp Reminders**

- **FR-024**: System MUST automatically send a WhatsApp reminder to the patient 24 hours before each appointment.
- **FR-025**: System MUST record the reminder delivery state for each appointment (e.g., Pending, Sent, Confirmed, Failed).
- **FR-026**: System MUST accept patient replies to reminders and, when a reply indicates confirmation, update the appointment's status to Confirmed.
- **FR-027**: System MUST reflect reminder-driven status changes on the practitioner's calendar.
- **FR-028**: System MUST process each inbound patient message only once, so a duplicate message does not trigger a repeated status change.
- **FR-029**: System MUST verify the authenticity of inbound reminder-reply messages before acting on them.

**Invoicing & Receipts**

- **FR-030**: Practitioners MUST be able to generate a receipt from either an appointment or a patient profile.
- **FR-031**: System MUST issue receipts through the clinic's configured external accounting software.
- **FR-032**: System MUST pre-fill the receipt amount from the treatment type's default price and allow the practitioner to edit it before issuing.
- **FR-033**: System MUST store a reference to and a link for each issued receipt.
- **FR-034**: System MUST present a clear error and avoid recording a partial receipt when receipt generation fails.

**System Administration**

- **FR-035**: System Admins MUST be able to view the list of registered clinics and platform-level information.
- **FR-036**: System MUST restrict the system administration area to users with the System Admin role.

**Security of Integrations**

- **FR-037**: System MUST store credentials for external services (messaging and accounting) securely and never expose them to client applications.

**PHI Attachment Viewer & Audit (added 2026-05-25 — M6.1)**

- **FR-038**: Practitioners MUST be able to view an attached patient file inline within the
  authenticated dashboard, without the file's underlying storage URL being recorded in the
  browser's address bar, navigation history, or any HTTP `Referer`.
- **FR-039**: Any URL the System mints to deliver an attachment for inline viewing MUST
  expire in 60 seconds or less from issuance, so that a leaked URL ceases to grant access
  almost immediately.
- **FR-040**: System MUST record an audit-log entry every time a user requests to view a
  specific attachment, capturing at minimum: the acting user, the clinic, the attachment id,
  and the timestamp. The audit entry MUST be written before the file or URL is returned to
  the user.
- **FR-041**: The viewer surface MUST release the in-memory file bytes (revoke any
  `blob:`/object URL and discard the `Blob`) as soon as it closes, so the PHI does not
  remain in browser memory after the modal is dismissed.

### Key Entities _(include if feature involves data)_

- **Clinic**: A practitioner's workspace and the unit of data isolation; owns all patients, appointments, treatment types, and integration settings.
- **User**: An authenticated account belonging to a clinic, with a role of Practitioner or System Admin.
- **Patient**: A person treated at the clinic; holds personal details, appointment history, SOAP notes, and attachments.
- **Treatment Type**: A category of service defining default duration, color, and optional default price.
- **Appointment**: A scheduled session linking a patient and a treatment type to a time slot, with a status and a reminder state.
- **Recurrence Rule**: The pattern that generates a series of recurring appointments.
- **SOAP Note**: A structured treatment summary (Subjective, Objective, Assessment, Plan) tied to a patient and optionally an appointment.
- **Attachment**: A document or image file linked to a patient profile.
- **Audit Log Entry**: An append-only record of a sensitive PHI access event (who, which
  clinic, which action, which resource, when) — initially used to track attachment-view
  requests.
- **Reminder**: The reminder message and confirmation state associated with an appointment.
- **Receipt**: A financial document issued through external accounting software, referencing an appointment and its amount.

## Success Criteria _(mandatory)_

### Measurable Outcomes

- **SC-001**: A practitioner can create a brand-new patient and book their first appointment in under 2 minutes.
- **SC-002**: A practitioner can reschedule an appointment by dragging it on the calendar, with no typing required.
- **SC-003**: At least 95% of appointment reminders are delivered to patients within the hour targeted for 24 hours before the appointment.
- **SC-004**: A patient's confirmation reply is reflected on the practitioner's calendar within 1 minute of the reply being received.
- **SC-005**: A practitioner can generate a receipt for an appointment in under 30 seconds.
- **SC-006**: Clinics that use automated reminders see a measurable reduction in no-shows, targeting at least 30% fewer no-shows within three months of adoption.
- **SC-007**: A practitioner can locate any patient through directory search in under 5 seconds.
- **SC-008**: 100% of attempts to access another clinic's data are blocked.
- **SC-009**: At least 95% of new practitioners complete sign-up and reach their dashboard on the first attempt without assistance.
- **SC-010**: 100% of attachment-view requests result in an audit-log row before the file
  is delivered to the user; zero presigned view URLs are minted with a TTL longer than 60
  seconds.

## Assumptions

- The target market is local independent clinics (e.g., the Israeli market); default time zone, language, and accounting integrations reflect that market.
- Each clinic is operated by a single practitioner in this release; the model permits multiple users per clinic later, but the experience assumes one practitioner per clinic.
- Subscription billing and payment processing are out of scope for this release; pricing plans on the marketing site are informational, and System Admin "billing" oversight is limited to viewing platform information.
- Patients are not system users — they have no login and interact only by receiving and replying to WhatsApp messages.
- Authentication is email-and-password with session-based access, and it underpins every Practitioner and System Admin user story.
- The "24 hours prior" reminder timing is interpreted relative to the appointment's local clinic time.
- A confirmation reply includes simple affirmative responses (for example "1", "yes", or the local-language equivalent); anything else is treated as unrecognized.
- WhatsApp message delivery and external receipt issuance depend on third-party services; the product's reminder and invoicing capabilities depend on those services being available and configured per clinic.
- Soft-deletion (history preservation) applies to patient records for clinical and regulatory continuity.
