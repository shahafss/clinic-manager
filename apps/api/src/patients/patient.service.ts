import { schemas } from '@clinic/shared';
import { phone } from '@clinic/utils';
import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';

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

    const row = await this.db.patient.update({ where: { id }, data, select: patientSelect });
    return toPatientResponse(row);
  }

  async softDelete(id: string): Promise<void> {
    await this.findOrThrow(id);
    await this.db.patient.update({ where: { id }, data: { deletedAt: new Date() } });
  }

  async presignAttachment(
    patientId: string,
    input: schemas.PresignRequest,
  ): Promise<schemas.PresignResponse> {
    await this.findOrThrow(patientId);

    const storageKey = this.storage.buildStorageKey(patientId, input.fileName);
    await this.db.attachment.create({
      data: {
        clinicId: this.tenant.clinicId,
        patientId,
        fileName: input.fileName,
        storageKey,
        mimeType: input.mimeType,
        sizeBytes: input.sizeBytes,
      },
    });

    return { uploadUrl: this.storage.createUploadUrl(storageKey), storageKey };
  }

  async listAttachments(patientId: string): Promise<schemas.AttachmentResponse[]> {
    await this.findOrThrow(patientId);
    const rows = await this.db.attachment.findMany({
      where: { patientId },
      orderBy: { uploadedAt: 'desc' },
    });
    return rows.map(toAttachmentResponse);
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
