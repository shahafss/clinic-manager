-- Step 2 (backfill): Populate clinicId on existing SoapNote rows from the
-- related Patient row. Every SoapNote has a patientId foreign key, so this
-- join covers all rows. After this migration every row has a non-null clinicId.

UPDATE "SoapNote"
SET "clinicId" = p."clinicId"
FROM "Patient" p
WHERE "SoapNote"."patientId" = p.id;
