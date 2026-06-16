# Implementation Plan: Patient Profile Page UI

**Branch**: `dev` (sub-phase) | **Date**: 2026-06-15 | **Spec**: this folder
**Input**: Claude Design prototype at `_design_prototypes/patient-profile/Patient Profile.html`
**Active project phase**: Phase 009 — Production-Readiness (UI sub-phase layered on
the existing M3 Patient CRM + M5 Appointments + M6 SOAP-notes / attachments backends).

## Summary

Re-skin the `/patients/[id]` Patient Profile route with the production design
derived from the Claude Design prototype, wired to the **existing** React Query
hooks. The prototype is a standalone Babel/CDN React app using a mock design
system (`window.ClinicManagerDesignSystem_e0e9f9` — `Button`, `Card`, `Icon`,
`Input`, `Avatar`), inline styles, `var(--*)` tokens, and **mock data**
(`PATIENT`, `APPTS`, `DOCS`, `NOTES`). We extract its structure into our Next.js
App Router conventions, in-house Tailwind components, custom SVG icons, and
design-system tokens — replacing all mock data with the real data layer and
**losing zero existing fields or actions**.

This is a **front-end-only** sub-phase. No Prisma, DTO, or controller changes —
`apps/api/src/{patients,appointments,soap-notes}/*` and the shared Zod schemas
(`packages/shared/src/schemas/{patient,appointment,soap-note,attachment}.ts`)
are the source of truth for the data shape.

## Technical Context

**Language/Version**: TypeScript (strict), React 18, Next.js 14+ App Router
**Primary Dependencies**: @tanstack/react-query, Tailwind CSS, next-intl (he/en + RTL)
**UI library decision**: In-house Tailwind primitives on existing design-system
tokens. **Do NOT add lucide-react, heroicons, or any external icon/UI library.**
Icons come ONLY from the raw SVG `<path>` data in the prototype (ported into new
components) or the existing custom set at `apps/web/src/components/ui/icons/*Icon.tsx`.
**Target route**: `apps/web/src/app/[locale]/(app)/patients/[id]/` (the repo uses
the `[locale]/(app)` route group). `page.tsx` is already a thin Server shell that
renders `PatientDetailPageClient`.
**Feature base**: `apps/web/src/features/patients/` (+ `features/soap-notes/`).
**Data layer (existing, REUSE — do not duplicate)**:
- `features/patients/api/usePatients.ts` — `usePatient`, `useUpdatePatient`,
  `useDeletePatient`, `usePatientAttachments`, `useUploadAttachment`.
- `features/patients/api/useAttachmentViewUrl.ts` — inline view URL.
- `features/appointments/api/useAppointments.ts` — `useAppointmentList`.
- `features/soap-notes/api/useSoapNotes.ts` — `useSoapNoteList`,
  `useCreateSoapNote`, `useUpdateSoapNote`.
**Testing**: Cypress E2E (web), co-located component tests; Jest for any new utils.

### Backend data shape (authoritative — from `@clinic/shared`)

| Prototype field         | Real schema field (source)                              | Notes                                                                 |
| ----------------------- | ------------------------------------------------------- | --------------------------------------------------------------------- |
| `PATIENT.name`          | `PatientResponse.fullName`                              | string                                                                |
| `PATIENT.phone`         | `PatientResponse.phoneE164`                             | display; edit form sends free-form `phone` (server normalizes E.164)  |
| `PATIENT.email`         | `PatientResponse.email`                                 | **nullable** → render `—`                                             |
| `PATIENT.dob`           | `PatientResponse.dateOfBirth`                           | **nullable**, `YYYY-MM-DD`; display "Mar 15, 1990 · Age 35"           |
| `PATIENT.complaint`     | `PatientResponse.mainComplaint`                         | **nullable** → render `—`; max 2000                                   |
| `PATIENT.notes`         | `PatientResponse.notes`                                 | **nullable**; max 5000; scrollable box                                |
| `PATIENT.since`         | `PatientResponse.createdAt`                             | format "Jan 12, 2024"                                                 |
| `APPTS[].date/time`     | `AppointmentResponse.startsAt` / `endsAt`               | ISO → local date + time range                                         |
| `APPTS[].status`        | `AppointmentResponse.status`                            | enum: SCHEDULED/CONFIRMED/COMPLETED/CANCELLED/NO_SHOW                  |
| `APPTS[].apptNotes`     | `AppointmentResponse.notes`                             | **nullable**; **read-only** in this view (edited via calendar modal)  |
| `APPTS[].soap`          | linked `SoapNoteResponse` where `appointmentId === id`  | S/O/A/P → `subjective`/`objective`/`assessment`/`plan`                |
| `DOCS[].name`           | `AttachmentResponse.fileName`                           |                                                                       |
| `DOCS[].mime`           | `AttachmentResponse.mimeType`                           | drives file-vs-image icon + inline-view gating                        |
| `DOCS[].size`           | `AttachmentResponse.sizeBytes`                          |                                                                       |
| `DOCS[].date`           | `AttachmentResponse.uploadedAt`                         | (not `createdAt`)                                                     |
| `NOTES[]` (standalone)  | `SoapNoteResponse` where `appointmentId === null`       | prototype `title` ≈ existing `assessment` summary line               |

### Actions that MUST be preserved (no regression)

- **Patient**: update (`useUpdatePatient` PATCH), delete (`useDeletePatient` DELETE).
- **Attachments**: presigned 3-step upload (`useUploadAttachment`), inline **View**
  (view-url + `AttachmentViewerModal`, gated by `isInlineViewableMime`), **Download**
  (download-url → `window.location.href`). Keep `ACCEPTED_TYPES` + 10 MiB cap copy.
- **SOAP (appointment-linked)**: create with `appointmentId`, update.
- **SOAP (standalone / unlinked)**: create without `appointmentId`, update.
- **Appointment history**: read via `useAppointmentList({ from, to, patientId })`.

### Decisions / divergences from current implementation

- **Inline edit** replaces the current `?edit=1` route-swap to a separate
  `PatientForm` for the *profile header*. The header card flips to an inline
  edit form (prototype Section A). `PatientForm` stays the source for **/new**.
  (Resolved — adopt prototype inline edit; keep create flow untouched.)
- **Inline delete-confirm banner** replaces the `window.confirm()` call.
- **Toast**: map the prototype's bespoke toast to the existing `Toast` primitive
  (009-B) — do not introduce a second toast system.
- **Attachments accordion**: the current split `AttachmentUploader` +
  `AttachmentList` sections are unified into one collapsible `DocumentsCard`
  (drop-zone + file list inside one accordion body).

## Constitution Check

- One component per file; dashboard components are `'use client'`; `page.tsx`
  stays a thin Server shell. ✅ (already conformant; preserved)
- React Query only for data; no Server Actions, no Server-Component fetching. ✅
- No `any`, no type casting — rely on shared Zod-inferred types. ✅
- Pure logic (byte/date/age formatting, initials) extracted to `packages/utils`,
  NOT inlined in components. ✅ (prototype inlines `fmtBytes`/`fmtDate` — must move)
- Tailwind tokens only; no inline styles, no new `*.module.css`. ✅
- RTL-safe logical properties (he/en). ✅
- Tests: Jest (utils) + Cypress E2E + co-located component tests. ✅

**No violations.** Gate passes.

## Phase 0 — Research

No NEEDS CLARIFICATION outstanding. The one open question (does an appointment
carry a free-text note for the prototype's "Appointment Notes" block?) is
**resolved**: `appointmentResponseSchema.notes` exists (nullable) — rendered
read-only here.

## Phase 1 — Design & Contracts

No new API contracts. New **utils** contracts (Jest-tested):
`computeAge(dobIso, nowIso)`, `formatDobWithAge`, `formatLongDate` (e.g.
"Jan 12, 2024"), `formatBytes` (replace inline copies). Component contracts and
extraction are enumerated in [tasks.md](./tasks.md).

See [tasks.md](./tasks.md) for the dependency-ordered task list.
