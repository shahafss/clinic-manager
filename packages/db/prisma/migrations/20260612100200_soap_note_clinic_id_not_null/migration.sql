-- Step 3 (contract): Make clinicId NOT NULL now that every row is backfilled,
-- then add the compound index used by the tenant guard and future queries.

-- AlterTable
ALTER TABLE "SoapNote" ALTER COLUMN "clinicId" SET NOT NULL;

-- CreateIndex
CREATE INDEX "SoapNote_clinicId_createdAt_idx" ON "SoapNote"("clinicId", "createdAt");
