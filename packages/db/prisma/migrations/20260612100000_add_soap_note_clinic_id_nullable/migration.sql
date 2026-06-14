-- Step 1 (expand): Add clinicId as nullable to SoapNote.
-- A backfill migration follows before the column is made NOT NULL.

-- AlterTable
ALTER TABLE "SoapNote" ADD COLUMN "clinicId" TEXT;

-- AddForeignKey
ALTER TABLE "SoapNote" ADD CONSTRAINT "SoapNote_clinicId_fkey" FOREIGN KEY ("clinicId") REFERENCES "Clinic"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
