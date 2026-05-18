# Contract: TreatmentTypeModule (M4 — planned)

CRUD for treatment types — the categories that drive appointment duration, color, and
default price. All endpoints authenticated and clinic-scoped. Covers FR-012, FR-014.

## Endpoints

### GET /treatment-types

List the clinic's treatment types.

- Query: `includeInactive` (default `false`).
- Response `200`: `TreatmentType[]`.

### GET /treatment-types/:id

Fetch one. Response `200` `TreatmentType`; `404` cross-tenant/absent.

### POST /treatment-types

Create a treatment type.

- Request: `{ name, defaultDurationMin, colorHex, defaultPriceCents? }`.
- Response `201`: created `TreatmentType`.
- Errors: `400` invalid hex color / non-positive duration; `409` duplicate `name` within
  the clinic.

### PATCH /treatment-types/:id

Update mutable fields, including `isActive`. Response `200`; `409` on a name collision.

### DELETE /treatment-types/:id

Deactivate the treatment type (`isActive = false`) rather than hard-deleting it.

- Response `200`. Historical appointments referencing it are left intact and still render
  with their original color and duration.

## Seeding

On clinic signup, three default treatment types are created: "General consultation",
"Cosmetic", "Pain relief".

## Edge cases covered by E2E

- Tenant isolation: clinic A cannot read or modify clinic B's treatment types.
- Duplicate name within a clinic returns `409`.
- Deactivation leaves historical appointments and their rendering intact.
