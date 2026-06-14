import { schemas } from '@clinic/shared';
import {
  buildActionItems,
  dayRangeUtc,
  followUpCutoffDate,
  getBirthdayWindowDates,
  getNextBirthday,
  getTurningAge,
  mergeActivityFeed,
  monthRangeUtc,
  splitFullName,
  weekRangeUtc,
} from '@clinic/utils';
import { Inject, Injectable } from '@nestjs/common';

import { TENANT_PRISMA, type TenantPrismaClient } from '../common/tenant/tenant-prisma';
import { TenantContext } from '../common/tenant/tenant.context';

const EXCLUDED_STATUSES: schemas.AppointmentStatus[] = ['CANCELLED', 'NO_SHOW'];

@Injectable()
export class DashboardService {
  constructor(
    @Inject(TENANT_PRISMA) private readonly db: TenantPrismaClient,
    private readonly tenant: TenantContext,
  ) {}

  async getMetrics(): Promise<schemas.DashboardMetrics> {
    const tz = await this.resolveClinicTimezone();
    const now = new Date();
    const week = weekRangeUtc(now, tz);
    const month = monthRangeUtc(now, tz);
    const clinicId = this.tenant.clinicId;

    const [
      activePatients,
      appointmentsThisWeek,
      appointmentsThisMonth,
      soapNotesThisMonth,
      treatmentGroups,
    ] = await Promise.all([
      // Patient.count() — auto-scoped (clinicId + deletedAt: null via extension)
      this.db.patient.count(),

      // Appointment counts — auto-scoped; exclude CANCELLED/NO_SHOW
      this.db.appointment.count({
        where: {
          startsAt: { gte: week.gte, lt: week.lt },
          status: { notIn: EXCLUDED_STATUSES },
        },
      }),
      this.db.appointment.count({
        where: {
          startsAt: { gte: month.gte, lt: month.lt },
          status: { notIn: EXCLUDED_STATUSES },
        },
      }),

      // SoapNote — NOT in TENANT_MODELS; scope explicitly through patient relation (D4)
      this.db.soapNote.count({
        where: {
          createdAt: { gte: month.gte, lt: month.lt },
          patient: { clinicId, deletedAt: null },
        },
      }),

      // Treatment-type distribution — auto-scoped; same filters as appointmentsThisMonth
      this.db.appointment.groupBy({
        by: ['treatmentTypeId'],
        where: {
          startsAt: { gte: month.gte, lt: month.lt },
          status: { notIn: EXCLUDED_STATUSES },
        },
        _count: { id: true },
        orderBy: { _count: { id: 'desc' } },
      }),
    ]);

    // Resolve treatment type names + colors in one auto-scoped read
    const treatmentTypeIds = treatmentGroups.map((g) => g.treatmentTypeId);
    const treatmentTypes =
      treatmentTypeIds.length > 0
        ? await this.db.treatmentType.findMany({
            where: { id: { in: treatmentTypeIds } },
            select: { id: true, name: true, colorHex: true },
          })
        : [];

    const treatmentTypeMap = new Map(treatmentTypes.map((tt) => [tt.id, tt]));
    const treatmentMix: schemas.TreatmentMixItem[] = treatmentGroups
      .map((g) => {
        const tt = treatmentTypeMap.get(g.treatmentTypeId);
        if (!tt) return null;
        return { name: tt.name, color: tt.colorHex, count: g._count.id };
      })
      .filter((item): item is schemas.TreatmentMixItem => item !== null);

    return {
      activePatients,
      appointmentsThisWeek,
      appointmentsThisMonth,
      soapNotesThisMonth,
      treatmentMix,
    };
  }

  async getAgenda(query: schemas.DashboardAgendaQuery): Promise<schemas.DashboardAgenda> {
    const tz = await this.resolveClinicTimezone();
    const now = new Date();
    const dateYmd = query.date ?? this.todayYmd(now, tz);
    const { gte, lt } = dayRangeUtc(dateYmd, tz);

    const AGENDA_STATUSES: schemas.AppointmentStatus[] = ['SCHEDULED', 'CONFIRMED', 'COMPLETED'];

    const rows = await this.db.appointment.findMany({
      where: {
        startsAt: { gte, lt },
        status: { in: AGENDA_STATUSES },
      },
      orderBy: { startsAt: 'asc' },
      include: {
        patient: { select: { id: true, fullName: true } },
        treatmentType: { select: { name: true, colorHex: true } },
      },
    });

    const items: schemas.AgendaItem[] = rows.map((row) => {
      const { firstName, lastName } = splitFullName(row.patient.fullName);
      return {
        id: row.id,
        startsAt: row.startsAt.toISOString(),
        endsAt: row.endsAt.toISOString(),
        status: row.status as schemas.AppointmentStatus,
        patient: { id: row.patient.id, firstName, lastName },
        treatmentType: { name: row.treatmentType.name, color: row.treatmentType.colorHex },
      };
    });

    return { date: dateYmd, items };
  }

  async getActivity(query: schemas.DashboardActivityQuery): Promise<schemas.DashboardActivity> {
    const limit = query.limit;
    const clinicId = this.tenant.clinicId;

    const [recentPatients, recentSoapNotes] = await Promise.all([
      // Patient additions — auto-scoped (clinicId + deletedAt: null via extension)
      this.db.patient.findMany({
        orderBy: { createdAt: 'desc' },
        take: limit,
        select: { id: true, fullName: true, createdAt: true },
      }),

      // SOAP notes — NOT in TENANT_MODELS; scope via patient relation (D4)
      this.db.soapNote.findMany({
        where: { patient: { clinicId, deletedAt: null } },
        orderBy: { createdAt: 'desc' },
        take: limit,
        select: {
          id: true,
          createdAt: true,
          patient: { select: { id: true, fullName: true } },
        },
      }),
    ]);

    const patientItems: schemas.ActivityItem[] = recentPatients.map((p) => ({
      type: 'patient_added' as const,
      id: p.id,
      patientId: p.id,
      patientName: p.fullName,
      occurredAt: p.createdAt.toISOString(),
    }));

    const soapItems: schemas.ActivityItem[] = recentSoapNotes.map((s) => ({
      type: 'soap_note_created' as const,
      id: s.id,
      patientId: s.patient.id,
      patientName: s.patient.fullName,
      occurredAt: s.createdAt.toISOString(),
    }));

    return { items: mergeActivityFeed(patientItems, soapItems, limit) };
  }

  async getActionItems(): Promise<schemas.DashboardActionItems> {
    const now = new Date();
    const in24h = new Date(now.getTime() + 24 * 60 * 60 * 1_000);
    const minus7d = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1_000);

    const [unconfirmed, missingSoap] = await Promise.all([
      this.db.appointment.findMany({
        where: { status: 'SCHEDULED', startsAt: { gte: now, lt: in24h } },
        include: { patient: { select: { id: true, fullName: true } } },
        take: 25,
      }),
      this.db.appointment.findMany({
        where: { status: 'COMPLETED', endsAt: { gte: minus7d }, soapNote: { is: null } },
        include: { patient: { select: { id: true, fullName: true } } },
        take: 25,
      }),
    ]);

    return { items: buildActionItems(unconfirmed, missingSoap, []) };
  }

  async getFollowUps(query: schemas.DashboardFollowUpsQuery): Promise<schemas.DashboardFollowUps> {
    const now = new Date();
    const cutoff = followUpCutoffDate(query.weeks, now);

    const patients = await this.db.patient.findMany({
      where: {
        appointments: {
          some: { status: 'COMPLETED', endsAt: { lt: cutoff } },
          none: { status: { notIn: ['CANCELLED', 'NO_SHOW'] }, startsAt: { gt: now } },
        },
      },
      select: {
        id: true,
        fullName: true,
        phoneE164: true,
        appointments: {
          where: { status: 'COMPLETED' },
          orderBy: { endsAt: 'desc' },
          take: 1,
          select: { endsAt: true },
        },
      },
      take: 50,
    });

    const MS_PER_WEEK = 7 * 24 * 60 * 60 * 1_000;
    const items: schemas.FollowUpItem[] = patients
      .filter((p) => p.appointments.length > 0)
      .map((p) => {
        const lastAppt = p.appointments[0]!;
        const lastVisitAt = lastAppt.endsAt;
        const weeksSinceLastVisit = Math.floor(
          (now.getTime() - lastVisitAt.getTime()) / MS_PER_WEEK,
        );
        return {
          patient: { id: p.id, fullName: p.fullName, phoneE164: p.phoneE164 },
          lastVisitAt: lastVisitAt.toISOString(),
          weeksSinceLastVisit,
        };
      })
      .sort((a, b) => a.lastVisitAt.localeCompare(b.lastVisitAt));

    return { items };
  }

  async getBirthdays(query: schemas.DashboardBirthdaysQuery): Promise<schemas.DashboardBirthdays> {
    const tz = await this.resolveClinicTimezone();
    const now = new Date();
    const windowPairs = getBirthdayWindowDates(now, query.days, tz);

    const patients = await this.db.patient.findMany({
      where: { dateOfBirth: { not: null } },
      select: { id: true, fullName: true, dateOfBirth: true },
    });

    const items: schemas.BirthdayItem[] = [];
    for (const p of patients) {
      if (!p.dateOfBirth) continue;
      const dob = p.dateOfBirth;
      const dobMonth = dob.getUTCMonth() + 1;
      const dobDay = dob.getUTCDate();
      const matchDay = dobMonth === 2 && dobDay === 29 ? 28 : dobDay;

      const inWindow = windowPairs.some((pair) => pair.month === dobMonth && pair.day === matchDay);
      if (!inWindow) continue;

      const nextBirthday = getNextBirthday(dob, now, tz);
      items.push({
        patient: { id: p.id, fullName: p.fullName },
        dateOfBirth: dob.toISOString().slice(0, 10),
        nextBirthday: nextBirthday.toISOString().slice(0, 10),
        turningAge: getTurningAge(dob, nextBirthday.getFullYear()),
      });
    }

    items.sort((a, b) => a.nextBirthday.localeCompare(b.nextBirthday));
    return { items };
  }

  private todayYmd(now: Date, tz: string): string {
    const zonedNow = new Date(now.toLocaleString('en-CA', { timeZone: tz }));
    const y = zonedNow.getFullYear();
    const m = String(zonedNow.getMonth() + 1).padStart(2, '0');
    const d = String(zonedNow.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  private async resolveClinicTimezone(): Promise<string> {
    const clinic = await this.db.clinic.findUnique({
      where: { id: this.tenant.clinicId },
      select: { timezone: true },
    });
    return clinic?.timezone ?? 'Asia/Jerusalem';
  }
}
