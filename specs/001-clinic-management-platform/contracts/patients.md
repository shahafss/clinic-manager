# Contract: PatientModule (M3 — planned)

Patient mini-CRM CRUD, search, and file attachments. All endpoints authenticated and
clinic-scoped. Covers FR-015, FR-017–FR-023.

## Endpoints

### GET /patients

List patients in the caller's clinic, paginated, searchable.

- Query: `q` (matches name case-insensitively or phone), `page`, `pageSize`.
- Response `200`: `{ items: Patient[], page, pageSize, total }`. Excludes soft-deleted
  patients.

### GET /patients/:id

Fetch one patient by id.

- Response `200`: `Patient` with personal details. Appointment history is fetched via
  `GET /appointments?patientId=`.
- Errors: `404` if absent, soft-deleted, or belonging to another clinic.

### POST /patients

Create a patient. Also used by the inline "Create New Patient" step of the New Appointment
flow.

- Request: `{ fullName, phone, email?, mainComplaint?, notes? }`. `phone` is normalized to
  E.164 by `packages/utils/phone`.
- Response `201`: created `Patient`.
- Errors: `400` missing `fullName` / invalid phone / invalid email.

### PATCH /patients/:id

Update mutable patient fields. Response `200` updated `Patient`; `404` cross-tenant/absent.

### DELETE /patients/:id

Soft-delete (sets `deletedAt`). Clinical history (appointments, SOAP notes) is preserved.

- Response `200`. A subsequent `GET /patients/:id` returns `404`.

### POST /patients/:id/attachments/presign

Issue a presigned upload URL for a file attachment.

- Request: `{ fileName, mimeType, sizeBytes }`.
- Response `201`: `{ uploadUrl, storageKey }`.
- Errors: `400` MIME type not in allowlist or `sizeBytes` over the cap.

### GET /patients/:id/attachments

List attachment metadata for the patient. Response `200`: `Attachment[]`.

## Edge cases covered by E2E

- Tenant isolation: clinic A receives `404` for clinic B's patient on every route.
- Search: case-insensitive partial name match, phone match, empty query, pagination.
- Soft delete then re-fetch returns `404`; the patient leaves the directory listing.
- Attachment presign: MIME allowlist rejection and size-cap rejection.
