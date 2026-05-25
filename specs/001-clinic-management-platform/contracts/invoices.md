# Contract: InvoiceModule (M9 — planned; was M8 before the 2026-05-25 dashboard renumbering)

Receipt generation through external accounting software. All endpoints authenticated and
clinic-scoped. Covers FR-030–FR-034, FR-037.

## Architecture

An `IInvoiceProvider` adapter abstracts the accounting provider; `MorningInvoiceProvider` is
the v1 implementation, with an iCount adapter scaffolded behind a feature flag. Per-clinic
API keys are stored AES-256-GCM-encrypted at rest and never returned to clients.

## Endpoints

### POST /appointments/:id/invoice

Generate a receipt for an appointment through the clinic's configured accounting provider.

- Request: `{ amountCents? }` — defaults to the treatment type's `defaultPriceCents`,
  overridable.
- Response `201`: `{ id, externalProvider, externalId, externalUrl, amountCents, currency,
status }`.
- Errors: `400` invalid amount; `404` appointment absent/cross-tenant; `409` an invoice
  already exists for the appointment; `422` the provider rejected the request;
  `502` the provider timed out or was unavailable. No partial `Invoice` row is persisted on
  failure.

### GET /invoices/:id

Fetch an issued invoice. Response `200` `Invoice`; `404` cross-tenant/absent.

### GET /patients/:patientId/invoices

List invoices for a patient (via their appointments). Response `200`: `Invoice[]`.

### PUT /clinic/invoice-config

Set or update the clinic's accounting integration.

- Request: `{ provider, apiKey, defaultDocType? }`. `apiKey` is encrypted at rest.
- Response `200`: `{ provider, defaultDocType }` — the API key is never echoed back.

## Edge cases covered by E2E

Using a `FakeMorningInvoiceProvider` to assert request shape and inject failure modes:

- Tenant isolation: clinic A cannot generate an invoice for clinic B's appointment.
- Request shape: correct line items, amount, currency, and customer details reach the
  provider.
- Provider timeout → `502`; provider 4xx → `422` with a mapped error code.
- Success persists an `Invoice` with `externalId` and `externalUrl`.
- A second invoice for the same appointment returns `409`.
