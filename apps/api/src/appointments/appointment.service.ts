import { schemas } from '@clinic/shared';
import { appointment, date } from '@clinic/utils';
import { ConflictException, Inject, Injectable, NotFoundException } from '@nestjs/common';

import { TENANT_PRISMA, type TenantPrismaClient } from '../common/tenant/tenant-prisma';
import { TenantContext } from '../common/tenant/tenant.context';

import type { Appointment, RecurrenceRule } from '@prisma/client';

const { addMinutes, expandRRule } = date;
const { findConflictingAppointments } = appointment;

type AppointmentWithPatient = Appointment & { patient: { fullName: string } | null };

function toResponse(row: Appointment): schemas.AppointmentResponse {
  return {
    id: row.id,
    clinicId: row.clinicId,
    practitionerId: row.practitionerId,
    patientId: row.patientId,
    treatmentTypeId: row.treatmentTypeId,
    startsAt: row.startsAt.toISOString(),
    endsAt: row.endsAt.toISOString(),
    status: row.status as schemas.AppointmentStatus,
    notes: row.notes,
    recurrenceRuleId: row.recurrenceRuleId,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

function toResponseWithPatient(row: AppointmentWithPatient): schemas.AppointmentResponse {
  return {
    ...toResponse(row),
    patientName: row.patient?.fullName,
  };
}

function toRecurrenceRuleResponse(row: RecurrenceRule): schemas.RecurrenceRuleResponse {
  return {
    id: row.id,
    clinicId: row.clinicId,
    rrule: row.rrule,
    startsAt: row.startsAt.toISOString(),
    endsAt: row.endsAt?.toISOString() ?? null,
  };
}

@Injectable()
export class AppointmentService {
  constructor(
    @Inject(TENANT_PRISMA) private readonly db: TenantPrismaClient,
    private readonly tenant: TenantContext,
  ) {}

  async list(from: string, to: string, patientId?: string): Promise<schemas.AppointmentResponse[]> {
    const rows = await this.db.appointment.findMany({
      where: {
        startsAt: { gte: new Date(from), lte: new Date(to) },
        ...(patientId ? { patientId } : {}),
      },
      orderBy: { startsAt: 'asc' },
      include: { patient: { select: { fullName: true } } },
    });
    return rows.map(toResponseWithPatient);
  }

  async getById(id: string): Promise<schemas.AppointmentResponse> {
    return toResponse(await this.findOrThrow(id));
  }

  async create(
    practitionerId: string,
    input: schemas.CreateAppointmentInput,
  ): Promise<schemas.AppointmentResponse | schemas.RecurringAppointmentResponse> {
    const clinicId = this.tenant.clinicId;

    const treatmentType = await this.db.treatmentType.findFirst({
      where: { id: input.treatmentTypeId },
    });
    if (!treatmentType) throw new NotFoundException('Treatment type not found');

    const patient = await this.db.patient.findFirst({ where: { id: input.patientId } });
    if (!patient) throw new NotFoundException('Patient not found');

    const startsAt = new Date(input.startsAt);
    const durationMin = input.durationMin ?? treatmentType.defaultDurationMin;
    const endsAt = addMinutes(startsAt, durationMin);

    await this.assertNoConflict({ id: '', practitionerId, startsAt, endsAt });

    if (input.recurrence) {
      return this.createRecurring(
        clinicId,
        practitionerId,
        input,
        startsAt,
        endsAt,
        input.recurrence,
      );
    }

    const row = await this.db.appointment.create({
      data: {
        clinicId,
        practitionerId,
        patientId: input.patientId,
        treatmentTypeId: input.treatmentTypeId,
        startsAt,
        endsAt,
        notes: input.notes ?? null,
      },
    });
    return toResponse(row);
  }

  async update(
    id: string,
    input: schemas.UpdateAppointmentInput,
  ): Promise<schemas.AppointmentResponse> {
    const existing = await this.findOrThrow(id);

    const startsAt = input.startsAt ? new Date(input.startsAt) : existing.startsAt;
    const currentDurationMin = Math.round(
      (existing.endsAt.getTime() - existing.startsAt.getTime()) / 60_000,
    );
    const endsAt = addMinutes(startsAt, input.durationMin ?? currentDurationMin);

    if (input.startsAt ?? input.durationMin) {
      await this.assertNoConflict({
        id,
        practitionerId: existing.practitionerId,
        startsAt,
        endsAt,
      });
    }

    if (input.patientId) {
      const patient = await this.db.patient.findFirst({ where: { id: input.patientId } });
      if (!patient) throw new NotFoundException('Patient not found');
    }

    const row = await this.db.appointment.update({
      where: { id },
      data: {
        ...(input.patientId ? { patientId: input.patientId } : {}),
        ...(input.startsAt ? { startsAt } : {}),
        ...((input.startsAt ?? input.durationMin) ? { endsAt } : {}),
        ...(input.treatmentTypeId ? { treatmentTypeId: input.treatmentTypeId } : {}),
        ...(input.notes !== undefined ? { notes: input.notes } : {}),
        ...(input.status ? { status: input.status } : {}),
      },
    });
    return toResponse(row);
  }

  async applyStatus(
    id: string,
    status: schemas.AppointmentStatus,
  ): Promise<schemas.AppointmentResponse> {
    await this.findOrThrow(id);
    const row = await this.db.appointment.update({ where: { id }, data: { status } });
    return toResponse(row);
  }

  /** Soft-deletes an appointment by stamping `deletedAt`; tenant reads then exclude it. */
  async softDelete(id: string): Promise<schemas.AppointmentResponse> {
    await this.findOrThrow(id);
    const row = await this.db.appointment.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
    return toResponse(row);
  }

  private async createRecurring(
    clinicId: string,
    practitionerId: string,
    input: schemas.CreateAppointmentInput,
    firstStartsAt: Date,
    firstEndsAt: Date,
    rruleString: string,
  ): Promise<schemas.RecurringAppointmentResponse> {
    const rule = await this.db.recurrenceRule.create({
      data: { clinicId, rrule: rruleString, startsAt: firstStartsAt },
    });

    const dtstart = firstStartsAt.toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z';
    const fullRRule = `DTSTART:${dtstart}\n${rruleString}`;

    const horizon = new Date(firstStartsAt);
    horizon.setDate(horizon.getDate() + 84);

    const occurrenceDates = expandRRule(fullRRule, { from: firstStartsAt, to: horizon });
    const durationMin = Math.round((firstEndsAt.getTime() - firstStartsAt.getTime()) / 60_000);

    const occurrences: Appointment[] = [];
    for (const oStartsAt of occurrenceDates) {
      const oEndsAt = addMinutes(oStartsAt, durationMin);
      const row = await this.db.appointment.create({
        data: {
          clinicId,
          practitionerId,
          patientId: input.patientId,
          treatmentTypeId: input.treatmentTypeId,
          startsAt: oStartsAt,
          endsAt: oEndsAt,
          notes: input.notes ?? null,
          recurrenceRuleId: rule.id,
        },
      });
      occurrences.push(row);
    }

    return {
      rule: toRecurrenceRuleResponse(rule),
      occurrences: occurrences.map(toResponse),
    };
  }

  private async assertNoConflict(candidate: {
    id: string;
    practitionerId: string;
    startsAt: Date;
    endsAt: Date;
  }): Promise<void> {
    const rows = await this.db.appointment.findMany({
      where: {
        practitionerId: candidate.practitionerId,
        startsAt: { lt: candidate.endsAt },
        endsAt: { gt: candidate.startsAt },
      },
      select: {
        id: true,
        practitionerId: true,
        startsAt: true,
        endsAt: true,
        status: true,
      },
    });

    const conflicts = findConflictingAppointments(
      candidate,
      rows.map((a) => ({
        id: a.id,
        practitionerId: a.practitionerId,
        startsAt: a.startsAt,
        endsAt: a.endsAt,
        status: a.status as schemas.AppointmentStatus,
      })),
    );

    if (conflicts.length > 0) {
      throw new ConflictException('This time slot overlaps an existing appointment');
    }
  }

  private async findOrThrow(id: string): Promise<Appointment> {
    const row = await this.db.appointment.findFirst({ where: { id } });
    if (!row) throw new NotFoundException('Appointment not found');
    return row;
  }
}
