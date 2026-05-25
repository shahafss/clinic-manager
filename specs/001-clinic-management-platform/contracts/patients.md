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

### GET /patients/:id/attachments/:attachmentId/download-url

Mint a short-lived presigned GET URL for the file. The signed URL carries
`response-content-disposition: attachment; filename="<original>"` so the browser
triggers a save-as. TTL: **300 seconds** (5 min). Tenant-scoped via the patient
relation — clinic A asking for clinic B's attachment id resolves to `404`.

- Response `200`: `{ url }`.
- Errors: `404` if the attachment is absent, soft-deleted, or belongs to another clinic.

### GET /patients/:id/attachments/:attachmentId/view-url (M6.1 — PHI viewer)

Mint a short-lived presigned GET URL intended for **inline rendering** inside the
secure in-app viewer modal. The signed URL does NOT carry
`response-content-disposition: attachment` — the browser renders the bytes inline
(PDF / image). TTL: **60 seconds**. The client must `fetch()` the URL into a
`Blob` and feed `URL.createObjectURL(blob)` to an `<iframe>`; the presigned URL
must never be assigned to `window.location` or an `<a href>` (it would leak into
browser history).

- Response `200`: `{ url, expiresInSeconds: 60 }`.
- Side effect: an `AuditLog` row is written before the URL is returned —
  `action: ATTACHMENT_VIEW`, `userId` from `TenantContext`, `resourceType: "Attachment"`,
  `resourceId: <attachmentId>`, `metadata: { fileName, mimeType, ipAddress, userAgent }`.
  A failed audit `INSERT` aborts with `500` and no URL is issued.
- Errors: `404` if the attachment is absent, soft-deleted, or belongs to another clinic.
- Auth: identical to the rest of the module — JWT required; rejected with `401`
  if missing/invalid.

## Edge cases covered by E2E

- Tenant isolation: clinic A receives `404` for clinic B's patient on every route, AND for
  clinic B's attachment id on `download-url` / `view-url`.
- Search: case-insensitive partial name match, phone match, empty query, pagination.
- Soft delete then re-fetch returns `404`; the patient leaves the directory listing.
- Attachment presign: MIME allowlist rejection and size-cap rejection.
- View URL: TTL is exactly 60 seconds (assert the response body field, and that the signed
  URL's `X-Amz-Expires=60` query parameter is present).
- View audit: a `200` response always inserts exactly one `AuditLog` row scoped to the
  caller's clinic; the row survives a subsequent attachment deletion.
