-- AlterEnum
ALTER TYPE "AuditAction" ADD VALUE 'ATTACHMENT_DELETE';

-- AlterTable
ALTER TABLE "Attachment" ADD COLUMN     "deletedAt" TIMESTAMP(3);

