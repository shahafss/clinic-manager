-- Add ATTACHMENT_DOWNLOAD to the AuditAction enum.
-- This enables audit-logging of the download-URL endpoint (B2).

ALTER TYPE "AuditAction" ADD VALUE 'ATTACHMENT_DOWNLOAD';
