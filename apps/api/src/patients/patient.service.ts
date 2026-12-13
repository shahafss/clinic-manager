import { schemas } from '@clinic/shared';
import { phone } from '@clinic/utils';
import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';

import { AuditService } from '../common/audit/audit.service';
import { StorageService } from '../common/storage/storage.service';
import { TENANT_PRISMA, type TenantPrismaClient } from '../common/tenant/tenant-prisma';
import { TenantContext } from '../common/tenant/tenant.context';

import type { Attachment, Prisma } from '@prisma/client';

/** Response projection — excludes the soft-delete marker from the wire shape. */
const patientSelect = {
  id: true,
  clinicId: true,
  fullName: true,
  phoneE164: true,
  email: true,
  mainComplaint: true,
  notes: true,
  dateOfBirth: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.PatientSelect;

type PatientRow = Prisma.PatientGetPayload<{ select: typeof patientSelect }>;

function toPatientResponse(row: PatientRow): schemas.PatientResponse {
  return {
    id: row.id,
    clinicId: row.clinicId,
    fullName: row.fullName,
    phoneE164: row.phoneE164,
    email: row.email,
    mainComplaint: row.mainComplaint,
    notes: row.notes,
    dateOfBirth: row.dateOfBirth ? row.dateOfBirth.toISOString().slice(0, 10) : null,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

function toAttachmentResponse(row: Attachment): schemas.AttachmentResponse {
  return {
    id: row.id,
    patientId: row.patientId,
    fileName: row.fileName,
    storageKey: row.storageKey,
    mimeType: row.mimeType,
    sizeBytes: row.sizeBytes,
    uploadedAt: row.uploadedAt.toISOString(),
  };
}

/**
 * Patient mini-CRM business logic. Every query runs through the tenant-scoped
 * Prisma client, so reads/writes are confined to the caller's clinic and
 * soft-deleted patients are excluded automatically.
 */
@Injectable()
export class PatientService {
  constructor(
    @Inject(TENANT_PRISMA) private readonly db: TenantPrismaClient,
    private readonly tenant: TenantContext,
    private readonly storage: StorageService,
    private readonly audit: AuditService,
  ) {}

  async list(query: schemas.PatientQuery): Promise<schemas.PatientListResponse> {
    const { page, pageSize, q } = query;
    const where: Prisma.PatientWhereInput = q
      ? {
          OR: [{ fullName: { contains: q, mode: 'insensitive' } }, { phoneE164: { contains: q } }],
        }
      : {};

    const [rows, total] = await Promise.all([
      this.db.patient.findMany({
        where,
        select: patientSelect,
        orderBy: { fullName: 'asc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      this.db.patient.count({ where }),
    ]);

    return { items: rows.map(toPatientResponse), page, pageSize, total };
  }

  async getById(id: string): Promise<schemas.PatientResponse> {
    return toPatientResponse(await this.findOrThrow(id));
  }

  async create(input: schemas.CreatePatientInput): Promise<schemas.PatientResponse> {
    const row = await this.db.patient.create({
      data: {
        clinicId: this.tenant.clinicId,
        fullName: input.fullName,
        phoneE164: this.toE164(input.phone),
        email: input.email || null,
        mainComplaint: input.mainComplaint || null,
        notes: input.notes || null,
        dateOfBirth: input.dateOfBirth ? new Date(input.dateOfBirth) : null,
      },
      select: patientSelect,
    });
    return toPatientResponse(row);
  }

  async update(id: string, input: schemas.UpdatePatientInput): Promise<schemas.PatientResponse> {
    await this.findOrThrow(id);

    const data: Prisma.PatientUpdateInput = {};
    if (input.fullName !== undefined) data.fullName = input.fullName;
    if (input.phone !== undefined) data.phoneE164 = this.toE164(input.phone);
    if (input.email !== undefined) data.email = input.email || null;
    if (input.mainComplaint !== undefined) data.mainComplaint = input.mainComplaint || null;
    if (input.notes !== undefined) data.notes = input.notes || null;
    if (input.dateOfBirth !== undefined)
      data.dateOfBirth = input.dateOfBirth ? new Date(input.dateOfBirth) : null;

    const row = await this.db.patient.update({ where: { id }, data, select: patientSelect });
    return toPatientResponse(row);
  }

  async softDelete(id: string): Promise<void> {
    await this.findOrThrow(id);
    await this.db.patient.update({ where: { id }, data: { deletedAt: new Date() } });
  }

  /**
   * Step 1 of upload: validate the patient is in the caller's tenant, mint a
   * collision-resistant storage key, and return a short-lived presigned PUT
   * URL. NO DB row is created here — that happens only after the browser
   * confirms the PUT succeeded (see `confirmAttachment`). This split makes
   * "phantom" attachment rows (DB row with no underlying file) impossible.
   */
  async presignAttachment(
    patientId: string,
    input: schemas.PresignRequest,
  ): Promise<schemas.PresignResponse> {
    await this.findOrThrow(patientId);
    const storageKey = this.storage.buildStorageKey(patientId, input.fileName);
    return { uploadUrl: this.storage.createUploadUrl(storageKey), storageKey };
  }

  /**
   * Step 2 of upload: called by the browser AFTER a successful 2xx PUT to
   * the presigned URL. Creates the DB row that tracks the file. The
   * `storageKey` must be one the API previously minted and must include the
   * patient prefix so a caller can't smuggle a row referencing another
   * patient's storage path.
   */
  async confirmAttachment(
    patientId: string,
    input: schemas.ConfirmAttachmentRequest,
  ): Promise<schemas.AttachmentResponse> {
    await this.findOrThrow(patientId);

    // Defensive: the storage key contract is `patients/<patientId>/<rand>-<name>`.
    // Reject anything that doesn't match — prevents cross-patient confusion.
    if (!input.storageKey.startsWith(`patients/${patientId}/`)) {
      throw new BadRequestException('storageKey does not belong to this patient');
    }

    const row = await this.db.attachment.create({
      data: {
        clinicId: this.tenant.clinicId,
        patientId,
        fileName: input.fileName,
        storageKey: input.storageKey,
        mimeType: input.mimeType,
        sizeBytes: input.sizeBytes,
      },
    });
    return toAttachmentResponse(row);
  }

  async listAttachments(patientId: string): Promise<schemas.AttachmentResponse[]> {
    await this.findOrThrow(patientId);
    const rows = await this.db.attachment.findMany({
      where: { patientId },
      orderBy: { uploadedAt: 'desc' },
    });
    return rows.map(toAttachmentResponse);
  }

  /**
   * Returns a short-lived presigned GET URL for a single attachment. The
   * lookup is tenant-scoped via the patient relation — clinic A asking for a
   * clinic-B attachment id resolves to nothing and 404s.
   */
  async createAttachmentDownloadUrl(
    patientId: string,
    attachmentId: string,
    request: { userId: string; ipAddress?: string; userAgent?: string },
  ): Promise<schemas.AttachmentDownloadResponse> {
    await this.findOrThrow(patientId);
    const attachment = await this.db.attachment.findFirst({
      where: { id: attachmentId, patientId },
    });
    if (!attachment) throw new NotFoundException('Attachment not found');

    // Audit before minting — a failed audit aborts the request rather than
    // silently issuing an unlogged download URL.
    await this.audit.recordAttachmentDownload({
      attachmentId: attachment.id,
      fileName: attachment.fileName,
      mimeType: attachment.mimeType,
      userId: request.userId,
      ...(request.ipAddress !== undefined && { ipAddress: request.ipAddress }),
      ...(request.userAgent !== undefined && { userAgent: request.userAgent }),
    });

    return {
      url: this.storage.createDownloadUrl(attachment.storageKey, attachment.fileName),
    };
  }

  /**
   * M6.1 secure inline-view flow. Returns a 60-second presigned GET URL with
   * NO `response-content-disposition: attachment` so the browser renders the
   * file inline inside the viewer modal.
   *
   * Order is intentional:
   *   1. Resolve the patient (404 if cross-tenant or missing).
   *   2. Resolve the attachment under that patient (404 if missing).
   *   3. **Audit FIRST** — a failed audit `INSERT` aborts the request so a
   *      successful `200` response always implies a logged access.
   *   4. Mint the short-lived URL.
   *
   * `userId`, `ipAddress`, and `userAgent` are passed in from the controller
   * (which has access to `@CurrentUser` and the raw `Request`) rather than
   * pulled from `TenantContext`, which only carries `clinicId`.
   */
  async createAttachmentViewUrl(
    patientId: string,
    attachmentId: string,
    request: { userId: string; ipAddress?: string; userAgent?: string },
  ): Promise<schemas.AttachmentViewUrlResponse> {
    await this.findOrThrow(patientId);
    const attachment = await this.db.attachment.findFirst({
      where: { id: attachmentId, patientId },
    });
    if (!attachment) throw new NotFoundException('Attachment not found');

    await this.audit.recordAttachmentView({
      attachmentId: attachment.id,
      fileName: attachment.fileName,
      mimeType: attachment.mimeType,
      userId: request.userId,
      // exactOptionalPropertyTypes: omit undefined keys entirely
      ...(request.ipAddress !== undefined && { ipAddress: request.ipAddress }),
      ...(request.userAgent !== undefined && { userAgent: request.userAgent }),
    });

    return {
      url: this.storage.createViewUrl(attachment.storageKey),
      expiresInSeconds: 60,
    };
  }

  /**
   * Soft-deletes a document (017, FR-044 to FR-046). Sets `deletedAt` and
   * writes the `ATTACHMENT_DELETE` audit row in one transaction; the stored
   * object and `storageKey` are kept. Unknown, foreign, or already-deleted
   * attachments are a 404 (the tenant extension hides deleted rows).
   */
  async deleteAttachment(
    patientId: string,
    attachmentId: string,
    request: { userId: string; ipAddress?: string; userAgent?: string },
  ): Promise<void> {
    await this.findOrThrow(patientId);
    const attachment = await this.db.attachment.findFirst({
      where: { id: attachmentId, patientId },
    });
    if (!attachment) throw new NotFoundException('Attachment not found');

    await this.db.$transaction([
      // `deletedAt: null` makes a concurrent second delete fail (P2025 -> 404) and roll back its audit row.
      this.db.attachment.update({
        where: { id: attachment.id, deletedAt: null },
        data: { deletedAt: new Date() },
      }),
      this.audit.attachmentDeleteWrite({
        attachmentId: attachment.id,
        patientId,
        fileName: attachment.fileName,
        mimeType: attachment.mimeType,
        userId: request.userId,
        ...(request.ipAddress !== undefined && { ipAddress: request.ipAddress }),
        ...(request.userAgent !== undefined && { userAgent: request.userAgent }),
      }),
    ]);
  }

  /** Loads a patient in the caller's clinic, or throws 404. */
  private async findOrThrow(id: string): Promise<PatientRow> {
    const row = await this.db.patient.findFirst({ where: { id }, select: patientSelect });
    if (!row) throw new NotFoundException('Patient not found');
    return row;
  }

  /** Normalizes a free-form phone to E.164 or rejects the request with 400. */
  private toE164(rawPhone: string): string {
    const result = phone.normalizeE164(rawPhone);
    if (!result.ok) throw new BadRequestException('Invalid phone number');
    return result.e164;
  }
}
