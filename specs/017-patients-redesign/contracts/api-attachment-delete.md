# Contract: Delete a document (017, FR-044 to FR-046)

## 1. Endpoint

`DELETE /patients/:id/attachments/:attachmentId`

| | |
|---|---|
| Auth | Bearer access token (global JWT guard, as every patients route) |
| Path | `id` — patient id; `attachmentId` — attachment id. No body, no query. |
| Success | `204 No Content`, empty body |
| Unauthenticated / bad token | `401` |
| Patient unknown, soft-deleted, or of another clinic | `404 { message: "Patient not found" }` |
| Attachment unknown, of another patient, of another clinic, or already deleted | `404 { message: "Attachment not found" }` |
| Audit or database failure | `500` via `AllExceptionsFilter`; nothing is changed (one transaction) |
| Throttling | the default bucket (as the other patients routes) |

Web client: `fetchWithAuth<void>(\`/patients/${patientId}/attachments/${attachmentId}\`, { method: 'DELETE' })` through the same-origin `/api` proxy (ADR 0001).

## 2. Effects

On success, in one database transaction:

1. `Attachment.deletedAt` = now (the row, `storageKey` and stored object are kept).
2. One `AuditLog` row: `clinicId` (tenant), `userId` (caller), `action: ATTACHMENT_DELETE`, `resourceType: 'Attachment'`, `resourceId: <attachmentId>`, `metadata: { fileName, mimeType, patientId, ipAddress | null, userAgent | null }`.

Afterwards (through the tenant extension's soft-delete rule):

- `GET /patients/:id/attachments` no longer lists it.
- `GET …/:attachmentId/view-url` and `…/download-url` return `404 Attachment not found` and write no audit row.
- A second `DELETE` returns `404`.
- A view URL minted before the deletion expires after 60 s; a download URL after 300 s (FR-046 "once that address expires").

## 3. Layering

| Layer | File | Responsibility |
|---|---|---|
| Controller | `apps/api/src/patients/patient.controller.ts` | route, `@HttpCode(HttpStatus.NO_CONTENT)`, `@CurrentUser()` and `@Req()` → `{ userId, ipAddress?, userAgent? }` (same code as the view route) |
| Service | `apps/api/src/patients/patient.service.ts` `deleteAttachment(patientId, attachmentId, request): Promise<void>` | `findOrThrow(patientId)`; `attachment.findFirst({ where: { id: attachmentId, patientId } })` → 404; `this.db.$transaction([update, this.audit.attachmentDeleteWrite(...)])` |
| Audit | `apps/api/src/common/audit/audit.service.ts` `attachmentDeleteWrite(input)` | returns the un-awaited `auditLog.create(...)` for batching (one narrow method per action, as the file's rule says) |
| Tenant | `apps/api/src/common/tenant/tenant-prisma.ts` | `'Attachment'` in `SOFT_DELETE_MODELS` |
| Schema | `packages/db/prisma/schema.prisma` + migration | data-model §1 |

## 4. E2E tests (`apps/api/test/e2e/patients/attachment-delete.e2e-spec.ts`, `[ASK]`)

Setup as `attachment-view.e2e-spec.ts` (two clinics, a patient each, attachments created through presign + confirm or directly through Prisma).

| Group | Case | Expect |
|---|---|---|
| Auth | no token | 401; row unchanged |
| Auth | invalid token | 401 |
| Validation (not found) | unknown `attachmentId` under a real patient | 404 |
| Validation (not found) | malformed `attachmentId` (`not-a-cuid`) and malformed patient id | 404, no audit row |
| Validation (not found) | unknown patient id | 404 |
| Validation (not found) | attachment of another patient of the same clinic, addressed under the first patient | 404; that row unchanged |
| Validation (not found) | already deleted | 404; still exactly one `ATTACHMENT_DELETE` row |
| Tenant isolation | clinic B deletes clinic A's attachment (A's patient id + A's attachment id) | 404; A's row `deletedAt` still null; no audit row for A's attachment |
| Happy path | delete | 204, empty body |
| Happy path | after delete: list | the attachment is absent; the other attachments remain |
| Happy path | after delete: view-url, download-url | 404 each; no new audit rows |
| Happy path | database | the row exists with `deletedAt` set; `storageKey` unchanged |
| Happy path | audit | exactly one `ATTACHMENT_DELETE` row with `clinicId`, `userId`, `resourceId`, `metadata.fileName`, `metadata.patientId` |
