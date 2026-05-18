# Contract: SoapNoteModule (M6 — planned)

SOAP treatment notes attached to patients and, optionally, to a specific appointment.
All endpoints authenticated and clinic-scoped. Covers FR-020.

## Endpoints

### GET /patients/:patientId/soap-notes

List a patient's SOAP notes, most recent first.

- Response `200`: `SoapNote[]`.
- Errors: `404` if the patient is absent or in another clinic.

### GET /soap-notes/:id

Fetch one SOAP note. Response `200`; `404` cross-tenant/absent.

### POST /patients/:patientId/soap-notes

Create a SOAP note for a patient, optionally linked to an appointment.

- Request: `{ appointmentId?, subjective, objective, assessment, plan }`.
- Response `201`: created `SoapNote` (`authorId` is the current user).
- Errors: `400` empty/over-length SOAP sections (validated by
  `packages/utils/soap/validateSoap`); `404` unknown patient; `409` the appointment
  already has a SOAP note, or the referenced appointment belongs to another clinic.

### PATCH /soap-notes/:id

Update SOAP section text.

- Response `200`: updated `SoapNote`. `createdAt` is preserved; `updatedAt` advances.
- Errors: `400` validation failure; `404` cross-tenant/absent.

## Edge cases covered by E2E

- Tenant isolation: a SOAP note cannot be attached to an appointment from another clinic.
- One SOAP note per appointment is enforced (`409` on a second).
- Updating a note preserves `createdAt`.
- Empty or over-length SOAP sections are rejected with `400`.
