import { Inject, Injectable } from '@nestjs/common';

import { TENANT_PRISMA, type TenantPrismaClient } from '../tenant/tenant-prisma';
import { TenantContext } from '../tenant/tenant.context';

/**
 * Records sensitive PHI-access events into the append-only `AuditLog` table.
 *
 * M6.1 ships with a single concrete action (`ATTACHMENT_VIEW`). Each action
 * gets its own narrow method (no generic `record(action, …)` entry point) so
 * the call sites stay obvious and new actions cannot be added by accident —
 * adding a new action requires extending the enum AND adding a method here,
 * both reviewable in the same diff.
 *
 * Calls MUST be made before the underlying resource (URL, bytes) is returned
 * to the caller. The Prisma `create` is awaited and throws on failure — the
 * service deliberately does NOT swallow errors so a failed audit aborts the
 * request rather than silently leaking access.
 */
@Injectable()
export class AuditService {
  constructor(
    @Inject(TENANT_PRISMA) private readonly db: TenantPrismaClient,
    private readonly tenant: TenantContext,
  ) {}

  /**
   * Records that a user requested to inline-view a specific attachment.
   *
   * `clinicId` is set explicitly here (belt-and-suspenders — the tenant Prisma
   * extension would inject it anyway, but Prisma's static types still demand
   * it on the input). `userId` is passed explicitly by the caller: the project
   * resolves the calling user via the `@CurrentUser` decorator, not via
   * `TenantContext`, so controllers own the responsibility of forwarding it.
   *
   * `metadata` snapshots the attachment's `fileName` and `mimeType` at the
   * time of the access along with the request's `ipAddress` and `userAgent`.
   * The snapshot is what makes the audit row meaningful long after the
   * attachment itself may have been deleted (the row's `resourceId` is a
   * plain string, not a FK).
   */
  /**
   * Records that a user requested a presigned download URL for an attachment.
   * Downloads are the higher-risk PHI egress path (B2 — no time limit on the
   * resulting URL like there is for view-URLs), so they receive their own
   * audit action distinct from `ATTACHMENT_VIEW`.
   */
  async recordAttachmentDownload(input: {
    attachmentId: string;
    fileName: string;
    mimeType: string;
    userId: string;
    ipAddress?: string;
    userAgent?: string;
  }): Promise<void> {
    await this.db.auditLog.create({
      data: {
        clinicId: this.tenant.clinicId,
        userId: input.userId,
        action: 'ATTACHMENT_DOWNLOAD',
        resourceType: 'Attachment',
        resourceId: input.attachmentId,
        metadata: {
          fileName: input.fileName,
          mimeType: input.mimeType,
          ipAddress: input.ipAddress ?? null,
          userAgent: input.userAgent ?? null,
        },
      },
    });
  }

  async recordAttachmentView(input: {
    attachmentId: string;
    fileName: string;
    mimeType: string;
    userId: string;
    ipAddress?: string;
    userAgent?: string;
  }): Promise<void> {
    await this.db.auditLog.create({
      data: {
        clinicId: this.tenant.clinicId,
        userId: input.userId,
        action: 'ATTACHMENT_VIEW',
        resourceType: 'Attachment',
        resourceId: input.attachmentId,
        metadata: {
          fileName: input.fileName,
          mimeType: input.mimeType,
          ipAddress: input.ipAddress ?? null,
          userAgent: input.userAgent ?? null,
        },
      },
    });
  }
}
