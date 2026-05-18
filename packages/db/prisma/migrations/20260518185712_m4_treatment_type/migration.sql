-- CreateTable
CREATE TABLE "TreatmentType" (
    "id" TEXT NOT NULL,
    "clinicId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "defaultDurationMin" INTEGER NOT NULL,
    "colorHex" TEXT NOT NULL,
    "defaultPriceCents" INTEGER,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TreatmentType_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "TreatmentType_clinicId_isActive_idx" ON "TreatmentType"("clinicId", "isActive");

-- CreateIndex
CREATE UNIQUE INDEX "TreatmentType_clinicId_name_key" ON "TreatmentType"("clinicId", "name");

-- AddForeignKey
ALTER TABLE "TreatmentType" ADD CONSTRAINT "TreatmentType_clinicId_fkey" FOREIGN KEY ("clinicId") REFERENCES "Clinic"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
