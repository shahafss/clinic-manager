import { schemas } from '@clinic/shared';
import { ConflictException, Inject, Injectable, NotFoundException } from '@nestjs/common';

import { TENANT_PRISMA, type TenantPrismaClient } from '../common/tenant/tenant-prisma';
import { TenantContext } from '../common/tenant/tenant.context';

import type { Prisma } from '@prisma/client';

const soapNoteSelect = {
  id: true,
  clinicId: true,
  patientId: true,
  appointmentId: true,
  authorId: true,
  subjective: true,
  objective: true,
  assessment: true,
  plan: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.SoapNoteSelect;

type SoapNoteRow = Prisma.SoapNoteGetPayload<{ select: typeof soapNoteSelect }>;

function toResponse(row: SoapNoteRow): schemas.SoapNoteResponse {
  return {
    id: row.id,
    patientId: row.patientId,
    appointmentId: row.appointmentId,
    authorId: row.authorId,
    subjective: row.subjective,
    objective: row.objective,
    assessment: row.assessment,
    plan: row.plan,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

/**
 * SOAP note business logic. Tenant isolation is enforced via nested patient
 * filter (`patient.clinicId` = caller's clinic) since SoapNote has no direct
 * `clinicId` field.
 */
@Injectable()
export class SoapNoteService {
  constructor(
    @Inject(TENANT_PRISMA) private readonly db: TenantPrismaClient,
    private readonly tenant: TenantContext,
  ) {}

  /** Verify the patient belongs to the caller's clinic; throw 404 otherwise. */
  private async assertPatientInClinic(patientId: string): Promise<void> {
    const patient = await this.db.patient.findFirst({
      where: { id: patientId },
      select: { id: true },
    });
    if (!patient) throw new NotFoundException('Patient not found');
  }

  async list(patientId: string): Promise<schemas.SoapNoteResponse[]> {
    await this.assertPatientInClinic(patientId);
    const rows = await this.db.soapNote.findMany({
      where: { patientId },
      select: soapNoteSelect,
      orderBy: { createdAt: 'desc' },
    });
    return rows.map(toResponse);
  }

  async getById(id: string): Promise<schemas.SoapNoteResponse> {
    const clinicId = this.tenant.clinicId;
    const row = await this.db.soapNote.findFirst({
      where: { id, patient: { clinicId } },
      select: soapNoteSelect,
    });
    if (!row) throw new NotFoundException('SOAP note not found');
    return toResponse(row);
  }

  async create(
    patientId: string,
    authorId: string,
    dto: schemas.CreateSoapNoteInput,
  ): Promise<schemas.SoapNoteResponse> {
    await this.assertPatientInClinic(patientId);
    const clinicId = this.tenant.clinicId;

    if (dto.appointmentId) {
      // Validate the appointment belongs to the same clinic
      const appt = await this.db.appointment.findFirst({
        where: { id: dto.appointmentId, clinicId },
        select: { id: true },
      });
      if (!appt) {
        throw new ConflictException('Appointment not found or belongs to a different clinic');
      }

      // Enforce one-per-appointment
      const existing = await this.db.soapNote.findFirst({
        where: { appointmentId: dto.appointmentId },
        select: { id: true },
      });
      if (existing) {
        throw new ConflictException('A SOAP note already exists for this appointment');
      }
    }

    const row = await this.db.soapNote.create({
      data: {
        clinicId,
        patientId,
        authorId,
        appointmentId: dto.appointmentId ?? null,
        subjective: dto.subjective.trim(),
        objective: dto.objective.trim(),
        assessment: dto.assessment.trim(),
        plan: dto.plan.trim(),
      },
      select: soapNoteSelect,
    });
    return toResponse(row);
  }

  async update(id: string, dto: schemas.UpdateSoapNoteInput): Promise<schemas.SoapNoteResponse> {
    const clinicId = this.tenant.clinicId;
    const existing = await this.db.soapNote.findFirst({
      where: { id, patient: { clinicId } },
      select: { id: true, createdAt: true },
    });
    if (!existing) throw new NotFoundException('SOAP note not found');

    const row = await this.db.soapNote.update({
      where: { id },
      data: {
        ...(dto.subjective !== undefined ? { subjective: dto.subjective.trim() } : {}),
        ...(dto.objective !== undefined ? { objective: dto.objective.trim() } : {}),
        ...(dto.assessment !== undefined ? { assessment: dto.assessment.trim() } : {}),
        ...(dto.plan !== undefined ? { plan: dto.plan.trim() } : {}),
      },
      select: soapNoteSelect,
    });
    return toResponse(row);
  }
}
