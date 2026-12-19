import { type INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import cookieParser from 'cookie-parser';
import { ZodValidationPipe } from 'nestjs-zod';
import request from 'supertest';

import { AppModule } from '../../../src/app.module';
import { bootTestDatabase, type BootedTestDb } from '../../support/postgres-container';

const SIGNUP_URL = '/auth/signup';

const signupTemplate = {
  clinicName: 'Dashboard Clinic',
  fullName: 'Practitioner Owner',
  email: 'dashboard@example.com',
  password: 'Str0ng!Pass99',
  timezone: 'Asia/Jerusalem',
  locale: 'he-IL',
};

async function buildApp(db: BootedTestDb): Promise<INestApplication> {
  const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
  const app = moduleRef.createNestApplication({ logger: false });
  app.use(cookieParser());
  app.useGlobalPipes(new ZodValidationPipe());
  await app.init();
  void db;
  return app;
}

async function signupClinic(
  app: INestApplication,
  overrides: Partial<typeof signupTemplate> = {},
): Promise<string> {
  const res = await request(app.getHttpServer())
    .post(SIGNUP_URL)
    .send({ ...signupTemplate, ...overrides })
    .expect(201);
  return res.body.accessToken as string;
}

function authed(
  app: INestApplication,
  method: 'get' | 'post' | 'patch' | 'delete',
  url: string,
  token: string,
) {
  return request(app.getHttpServer())[method](url).set('Authorization', `Bearer ${token}`);
}

// ─── helpers for seeding ────────────────────────────────────────────────────

async function createPatient(
  app: INestApplication,
  token: string,
  overrides: Record<string, unknown> = {},
) {
  const res = await authed(app, 'post', '/patients', token)
    .send({
      fullName: 'Test Patient',
      phone: '054-000-0000',
      ...overrides,
    })
    .expect(201);
  return res.body as { id: string };
}

async function createTreatmentType(app: INestApplication, token: string) {
  const res = await authed(app, 'post', '/treatment-types', token)
    .send({ name: 'Consultation', colorHex: '#AABBCC', defaultDurationMin: 30 })
    .expect(201);
  return res.body as { id: string };
}

async function createAppointment(
  app: INestApplication,
  token: string,
  patientId: string,
  treatmentTypeId: string,
  startsAt: string,
  status?: string,
) {
  const res = await authed(app, 'post', '/appointments', token)
    .send({ patientId, treatmentTypeId, startsAt, durationMin: 30 })
    .expect(201);
  const appt = res.body as { id: string };
  if (status) {
    await authed(app, 'post', `/appointments/${appt.id}/status`, token)
      .send({ status })
      .expect(200);
  }
  return appt;
}

/**
 * Returns an ISO string for a time that is within the current calendar month
 * at UTC hour `hourOffset` on the 1st of the month, so the appointment falls
 * inside `monthRangeUtc` without conflicting with same-practitioner appointments
 * created in other test cases (each test signs up a fresh clinic).
 */
function currentMonthIso(dayOfMonth: number, utcHour: number): string {
  const now = new Date();
  return new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), dayOfMonth, utcHour, 0, 0, 0),
  ).toISOString();
}

/** Today's `YYYY-MM-DD` on the test clinic's calendar (the sv-SE locale formats dates that way). */
function todayInClinic(): string {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: signupTemplate.timezone }).format(new Date());
}

// ─────────────────────────────────────────────────────────────────────────────

describe('Dashboard (e2e)', () => {
  let app: INestApplication;
  let db: BootedTestDb;

  beforeAll(async () => {
    db = await bootTestDatabase();
    app = await buildApp(db);
  });

  afterAll(async () => {
    await app.close();
    await db.stop();
  });

  // ═══════════════════════════════════════════════════════════════════════════
  // GET /dashboard/metrics
  // ═══════════════════════════════════════════════════════════════════════════

  describe('GET /dashboard/metrics', () => {
    // ── G1: Auth guard ─────────────────────────────────────────────────────

    it('G1 — 401 without token', async () => {
      await request(app.getHttpServer()).get('/dashboard/metrics').expect(401);
    });

    it('G1 — 401 with invalid token', async () => {
      await request(app.getHttpServer())
        .get('/dashboard/metrics')
        .set('Authorization', 'Bearer not.a.real.token')
        .expect(401);
    });

    // ── G6: Empty clinic → all zeros ───────────────────────────────────────

    it('G6 — empty clinic returns all zeros and empty treatmentMix', async () => {
      const token = await signupClinic(app, { email: 'empty-metrics@example.com' });
      const res = await authed(app, 'get', '/dashboard/metrics', token).expect(200);
      expect(res.body).toEqual({
        activePatients: 0,
        appointmentsThisWeek: 0,
        appointmentsThisMonth: 0,
        soapNotesThisMonth: 0,
        treatmentMix: [],
      });
    });

    // ── G2: Soft-deleted patients excluded ─────────────────────────────────

    it('G2 — soft-deleted patient not counted in activePatients', async () => {
      const token = await signupClinic(app, { email: 'softdelete-metrics@example.com' });

      // Create two patients
      const p1 = await createPatient(app, token, {
        fullName: 'Active Patient',
        phone: '054-111-1111',
      });
      const p2 = await createPatient(app, token, {
        fullName: 'Deleted Patient',
        phone: '054-222-2222',
      });

      // Soft-delete p2
      await authed(app, 'delete', `/patients/${p2.id}`, token).expect(200);

      const res = await authed(app, 'get', '/dashboard/metrics', token).expect(200);
      expect(res.body.activePatients).toBe(1);
      void p1;
    });

    // ── G3/G4: CANCELLED/NO_SHOW appointments excluded ─────────────────────

    it('G3/G4 — CANCELLED and NO_SHOW appointments excluded from week/month counts', async () => {
      const token = await signupClinic(app, { email: 'status-metrics@example.com' });
      const patient = await createPatient(app, token, {
        fullName: 'Status Patient',
        phone: '054-333-3333',
      });
      const tt = await createTreatmentType(app, token);

      // One CONFIRMED appointment (should count)
      const todayUtc = new Date();
      const todayIso = todayUtc.toISOString();
      await createAppointment(app, token, patient.id, tt.id, todayIso, 'CONFIRMED');

      // One CANCELLED appointment (should NOT count)
      const laterIso = new Date(Date.now() + 3_600_000).toISOString();
      await createAppointment(app, token, patient.id, tt.id, laterIso, 'CANCELLED');

      // One NO_SHOW appointment (should NOT count)
      const evenLaterIso = new Date(Date.now() + 7_200_000).toISOString();
      await createAppointment(app, token, patient.id, tt.id, evenLaterIso, 'NO_SHOW');

      const res = await authed(app, 'get', '/dashboard/metrics', token).expect(200);
      expect(res.body.appointmentsThisWeek).toBe(1);
      expect(res.body.appointmentsThisMonth).toBe(1);
    });

    // ── Happy path: correct response shape + treatmentMix ──────────────────

    it('happy path — response includes treatmentMix array with name/color/count', async () => {
      const token = await signupClinic(app, { email: 'happy-metrics@example.com' });
      const patient = await createPatient(app, token, {
        fullName: 'First Patient',
        phone: '054-444-4444',
      });
      const tt = await createTreatmentType(app, token);

      await createAppointment(app, token, patient.id, tt.id, currentMonthIso(4, 8), 'CONFIRMED');

      const res = await authed(app, 'get', '/dashboard/metrics', token).expect(200);
      expect(typeof res.body.activePatients).toBe('number');
      expect(typeof res.body.appointmentsThisWeek).toBe('number');
      expect(typeof res.body.appointmentsThisMonth).toBe('number');
      expect(typeof res.body.soapNotesThisMonth).toBe('number');
      expect(Array.isArray(res.body.treatmentMix)).toBe(true);

      // The treatment type we seeded should appear in the mix
      const mix = res.body.treatmentMix as Array<{ name: string; color: string; count: number }>;
      expect(mix.length).toBeGreaterThanOrEqual(1);
      expect(mix[0]).toMatchObject({ name: 'Consultation', count: expect.any(Number) });
      expect(mix[0]?.color).toMatch(/^#[0-9A-Fa-f]{6}$/);
    });

    // ── Treatment mix isolation ─────────────────────────────────────────────

    it('treatmentMix — CANCELLED/NO_SHOW appointments excluded', async () => {
      const token = await signupClinic(app, { email: 'tm-status-metrics@example.com' });
      const patient = await createPatient(app, token, {
        fullName: 'TM Patient',
        phone: '054-555-5555',
      });
      const tt = await createTreatmentType(app, token);

      // Well-separated times within the current month to avoid booking conflicts
      await createAppointment(app, token, patient.id, tt.id, currentMonthIso(2, 6), 'CONFIRMED');
      await createAppointment(app, token, patient.id, tt.id, currentMonthIso(2, 10), 'CANCELLED');

      const res = await authed(app, 'get', '/dashboard/metrics', token).expect(200);
      const mix = res.body.treatmentMix as Array<{ name: string; count: number }>;
      const entry = mix.find((m) => m.name === 'Consultation');
      expect(entry?.count).toBe(1); // only the CONFIRMED appointment
    });

    it('treatmentMix — sorted descending by count', async () => {
      const token = await signupClinic(app, { email: 'tm-sort-metrics@example.com' });
      const patient = await createPatient(app, token, {
        fullName: 'Sort Patient',
        phone: '054-666-6666',
      });

      // Two treatment types
      const ttA = await authed(app, 'post', '/treatment-types', token)
        .send({ name: 'TypeA', colorHex: '#AA0000', defaultDurationMin: 30 })
        .expect(201)
        .then((r) => r.body as { id: string });
      const ttB = await authed(app, 'post', '/treatment-types', token)
        .send({ name: 'TypeB', colorHex: '#0000BB', defaultDurationMin: 30 })
        .expect(201)
        .then((r) => r.body as { id: string });

      // 1 appointment for TypeA, 2 for TypeB — well-separated to avoid booking conflicts
      await createAppointment(app, token, patient.id, ttA.id, currentMonthIso(3, 6));
      await createAppointment(app, token, patient.id, ttB.id, currentMonthIso(3, 9));
      await createAppointment(app, token, patient.id, ttB.id, currentMonthIso(3, 12));

      const res = await authed(app, 'get', '/dashboard/metrics', token).expect(200);
      const mix = res.body.treatmentMix as Array<{ name: string; count: number }>;
      const typeB = mix.find((m) => m.name === 'TypeB');
      const typeA = mix.find((m) => m.name === 'TypeA');
      expect(typeB?.count).toBe(2);
      expect(typeA?.count).toBe(1);
      // TypeB (count=2) should come before TypeA (count=1) in the array
      expect(mix.indexOf(typeB!)).toBeLessThan(mix.indexOf(typeA!));
    });

    // ── G-ISO: Tenant isolation ─────────────────────────────────────────────

    it('G-ISO — clinic A metrics do not bleed into clinic B', async () => {
      const tokenA = await signupClinic(app, { email: 'iso-a-metrics@example.com' });
      const tokenB = await signupClinic(app, { email: 'iso-b-metrics@example.com' });

      // Seed clinic A: 3 patients
      await createPatient(app, tokenA, { fullName: 'Clinic A Patient 1', phone: '054-001-0001' });
      await createPatient(app, tokenA, { fullName: 'Clinic A Patient 2', phone: '054-001-0002' });
      await createPatient(app, tokenA, { fullName: 'Clinic A Patient 3', phone: '054-001-0003' });

      // Seed clinic B: 99 patients (create enough to be distinct)
      for (let i = 1; i <= 5; i++) {
        await createPatient(app, tokenB, {
          fullName: `Clinic B Patient ${i}`,
          phone: `054-002-000${i}`,
        });
      }

      const resA = await authed(app, 'get', '/dashboard/metrics', tokenA).expect(200);
      const resB = await authed(app, 'get', '/dashboard/metrics', tokenB).expect(200);

      expect(resA.body.activePatients).toBe(3);
      expect(resB.body.activePatients).toBe(5);
      // Clinic A's count must not be inflated by clinic B
      expect(resA.body.activePatients).not.toBe(resB.body.activePatients);
    });
  });

  // ═══════════════════════════════════════════════════════════════════════════
  // GET /dashboard/agenda
  // ═══════════════════════════════════════════════════════════════════════════

  describe('GET /dashboard/agenda', () => {
    // ── G1: Auth guard ─────────────────────────────────────────────────────

    it('G1 — 401 without token', async () => {
      await request(app.getHttpServer()).get('/dashboard/agenda').expect(401);
    });

    // ── G7: DTO validation ─────────────────────────────────────────────────

    it('G7 — rejects malformed ?date= with 400', async () => {
      const token = await signupClinic(app, { email: 'agenda-dto-a@example.com' });
      await authed(app, 'get', '/dashboard/agenda?date=bogus', token).expect(400);
    });

    it('G7 — rejects invalid calendar date with 400', async () => {
      const token = await signupClinic(app, { email: 'agenda-dto-b@example.com' });
      await authed(app, 'get', '/dashboard/agenda?date=2026-13-40', token).expect(400);
    });

    // ── G6: Empty day → empty items array ──────────────────────────────────

    it('G6 — empty clinic returns { date, items: [] }', async () => {
      const token = await signupClinic(app, { email: 'empty-agenda@example.com' });
      const res = await authed(app, 'get', '/dashboard/agenda?date=2026-06-05', token).expect(200);
      expect(res.body.date).toBe('2026-06-05');
      expect(res.body.items).toEqual([]);
    });

    it("without ?date= → defaults to today on the clinic's calendar", async () => {
      const token = await signupClinic(app, { email: 'default-date-agenda@example.com' });
      const res = await authed(app, 'get', '/dashboard/agenda', token).expect(200);
      expect(res.body.date).toBe(todayInClinic());
      expect(res.body.items).toEqual([]);
    });

    // ── G8/G9: Happy path — shape + exclusions + ordering ──────────────────

    it('G8/G9 — returns agenda items with patient first/last name and treatmentType', async () => {
      const token = await signupClinic(app, { email: 'happy-agenda@example.com' });
      const patient = await createPatient(app, token, {
        fullName: 'Dana Levi',
        phone: '054-100-0001',
      });
      const tt = await createTreatmentType(app, token);

      // Two appointments on 2099-01-15 (far future ensures they're in range regardless of TZ)
      const appt1StartsAt = '2099-01-15T08:00:00.000Z';
      const appt2StartsAt = '2099-01-15T09:00:00.000Z';
      // A cancelled one that should be excluded
      const cancelledAt = '2099-01-15T10:00:00.000Z';

      await createAppointment(app, token, patient.id, tt.id, appt1StartsAt);
      await createAppointment(app, token, patient.id, tt.id, appt2StartsAt);
      await createAppointment(app, token, patient.id, tt.id, cancelledAt, 'CANCELLED');

      const res = await authed(app, 'get', '/dashboard/agenda?date=2099-01-15', token).expect(200);

      expect(res.body.date).toBe('2099-01-15');
      // Only the two non-cancelled items
      expect(res.body.items).toHaveLength(2);

      type AgendaRow = {
        startsAt: string;
        patient: { firstName: string; lastName: string };
        treatmentType: { name: string; color: string };
      };
      const agendaItems = res.body.items as AgendaRow[];
      const first = agendaItems[0];
      const second = agendaItems[1];

      // Ordered startsAt ASC — G8
      expect(new Date(first!.startsAt) <= new Date(second!.startsAt)).toBe(true);

      // Patient shape has firstName/lastName — G9
      expect(first!.patient.firstName).toBe('Dana');
      expect(first!.patient.lastName).toBe('Levi');

      // Treatment type shape
      expect(first!.treatmentType.name).toBe('Consultation');
      expect(first!.treatmentType.color).toBeDefined();
    });

    // ── G-ISO: Tenant isolation ─────────────────────────────────────────────

    it('G-ISO — clinic A agenda does not include clinic B appointments', async () => {
      const tokenA = await signupClinic(app, { email: 'iso-a-agenda@example.com' });
      const tokenB = await signupClinic(app, { email: 'iso-b-agenda@example.com' });

      const patientA = await createPatient(app, tokenA, {
        fullName: 'Clinic A Patient',
        phone: '054-200-0001',
      });
      const patientB = await createPatient(app, tokenB, {
        fullName: 'Clinic B Patient',
        phone: '054-200-0002',
      });
      const ttA = await createTreatmentType(app, tokenA);
      const ttB = await createTreatmentType(app, tokenB);

      const apptDate = '2099-02-20T08:00:00.000Z';
      await createAppointment(app, tokenA, patientA.id, ttA.id, apptDate);
      await createAppointment(app, tokenB, patientB.id, ttB.id, apptDate);

      const resA = await authed(app, 'get', '/dashboard/agenda?date=2099-02-20', tokenA).expect(
        200,
      );
      const resB = await authed(app, 'get', '/dashboard/agenda?date=2099-02-20', tokenB).expect(
        200,
      );

      // Each clinic sees exactly its own appointment
      expect(resA.body.items).toHaveLength(1);
      expect(resB.body.items).toHaveLength(1);

      const aIds = (resA.body.items as Array<{ id: string; patient: { firstName: string } }>).map(
        (i) => i.patient.firstName,
      );
      const bIds = (resB.body.items as Array<{ id: string; patient: { firstName: string } }>).map(
        (i) => i.patient.firstName,
      );

      expect(aIds).not.toContain('Clinic B Patient');
      expect(bIds).not.toContain('Clinic A Patient');
    });
  });

  // ═══════════════════════════════════════════════════════════════════════════
  // GET /dashboard/activity
  // ═══════════════════════════════════════════════════════════════════════════

  describe('GET /dashboard/activity', () => {
    // ── G1: Auth guard ─────────────────────────────────────────────────────

    it('G1 — 401 without token', async () => {
      await request(app.getHttpServer()).get('/dashboard/activity').expect(401);
    });

    // ── G11: DTO validation ────────────────────────────────────────────────

    it('G11 — rejects limit > 25 with 400', async () => {
      const token = await signupClinic(app, { email: 'activity-dto-a@example.com' });
      await authed(app, 'get', '/dashboard/activity?limit=99', token).expect(400);
    });

    it('G11 — rejects limit < 1 with 400', async () => {
      const token = await signupClinic(app, { email: 'activity-dto-b@example.com' });
      await authed(app, 'get', '/dashboard/activity?limit=0', token).expect(400);
    });

    it('G11 — rejects non-integer limit with 400', async () => {
      const token = await signupClinic(app, { email: 'activity-dto-c@example.com' });
      await authed(app, 'get', '/dashboard/activity?limit=abc', token).expect(400);
    });

    // ── G6: Empty clinic → empty items ─────────────────────────────────────

    it('G6 — empty clinic returns { items: [] }', async () => {
      const token = await signupClinic(app, { email: 'empty-activity@example.com' });
      const res = await authed(app, 'get', '/dashboard/activity', token).expect(200);
      expect(res.body.items).toEqual([]);
    });

    // ── G12: Happy path — shape, order, limit ──────────────────────────────

    it('G12 — returns discriminated-union items newest-first', async () => {
      const token = await signupClinic(app, { email: 'happy-activity@example.com' });
      const patient = await createPatient(app, token, {
        fullName: 'Activity Patient',
        phone: '054-300-0001',
      });

      const res = await authed(app, 'get', '/dashboard/activity?limit=10', token).expect(200);
      const items = res.body.items as Array<{
        type: string;
        id: string;
        patientId: string;
        patientName: string;
        occurredAt: string;
      }>;

      // The patient addition should appear
      const patientItem = items.find((i) => i.type === 'patient_added');
      expect(patientItem).toBeDefined();
      expect(patientItem?.patientName).toBe('Activity Patient');
      void patient;
    });

    it('G12 — respects limit', async () => {
      const token = await signupClinic(app, { email: 'limit-activity@example.com' });
      // Create 3 patients
      for (let i = 1; i <= 3; i++) {
        await createPatient(app, token, {
          fullName: `Limit Patient ${i}`,
          phone: `054-400-000${i}`,
        });
      }
      const res = await authed(app, 'get', '/dashboard/activity?limit=2', token).expect(200);
      expect(res.body.items).toHaveLength(2);
    });

    it('G12 — soft-deleted patient does not appear in feed', async () => {
      const token = await signupClinic(app, { email: 'softdel-activity@example.com' });
      const visible = await createPatient(app, token, {
        fullName: 'Visible Patient',
        phone: '054-500-0001',
      });
      const deleted = await createPatient(app, token, {
        fullName: 'Deleted Patient',
        phone: '054-500-0002',
      });
      await authed(app, 'delete', `/patients/${deleted.id}`, token).expect(200);

      const res = await authed(app, 'get', '/dashboard/activity?limit=25', token).expect(200);
      const names = (res.body.items as Array<{ patientName: string }>).map((i) => i.patientName);
      expect(names).toContain('Visible Patient');
      expect(names).not.toContain('Deleted Patient');
      void visible;
    });

    // ── G-ISO: Tenant isolation ─────────────────────────────────────────────

    it('G-ISO — clinic A activity does not include clinic B data', async () => {
      const tokenA = await signupClinic(app, { email: 'iso-a-activity@example.com' });
      const tokenB = await signupClinic(app, { email: 'iso-b-activity@example.com' });

      await createPatient(app, tokenA, { fullName: 'Clinic A Only', phone: '054-600-0001' });
      await createPatient(app, tokenB, { fullName: 'Clinic B Only', phone: '054-600-0002' });

      const resA = await authed(app, 'get', '/dashboard/activity', tokenA).expect(200);
      const resB = await authed(app, 'get', '/dashboard/activity', tokenB).expect(200);

      const namesA = (resA.body.items as Array<{ patientName: string }>).map((i) => i.patientName);
      const namesB = (resB.body.items as Array<{ patientName: string }>).map((i) => i.patientName);

      expect(namesA).not.toContain('Clinic B Only');
      expect(namesB).not.toContain('Clinic A Only');
    });
  });

  // ───────────────────────────────────────────────────────────────────────────
  // GET /dashboard/action-items
  // ───────────────────────────────────────────────────────────────────────────

  describe('GET /dashboard/action-items', () => {
    it('G1 — 401 without token', async () => {
      await request(app.getHttpServer()).get('/dashboard/action-items').expect(401);
    });

    it('G6 — empty clinic returns { items: [] }', async () => {
      const token = await signupClinic(app, { email: 'empty-action-items@example.com' });
      const res = await authed(app, 'get', '/dashboard/action-items', token).expect(200);
      expect(res.body.items).toEqual([]);
    });

    it('happy path — completed appt with no SOAP note within 7 days appears as missing_soap_note', async () => {
      const token = await signupClinic(app, { email: 'missing-soap@example.com' });
      const patient = await createPatient(app, token, {
        fullName: 'Soap Missing Patient',
        phone: '054-800-0001',
      });
      const tt = await createTreatmentType(app, token);
      // Appointment ended 2 days ago (started 2 days ago, duration 30 min)
      const twoDaysAgo = new Date(Date.now() - 2 * 24 * 60 * 60 * 1_000).toISOString();
      await createAppointment(app, token, patient.id, tt.id, twoDaysAgo, 'COMPLETED');

      const res = await authed(app, 'get', '/dashboard/action-items', token).expect(200);
      const items = res.body.items as Array<{ type: string; patient: { fullName: string } }>;
      const missingSoap = items.filter((i) => i.type === 'missing_soap_note');
      expect(missingSoap.length).toBeGreaterThanOrEqual(1);
      expect(missingSoap.some((i) => i.patient.fullName === 'Soap Missing Patient')).toBe(true);
    });

    it('completed appt older than 7 days does NOT appear as missing_soap_note', async () => {
      const token = await signupClinic(app, { email: 'old-completed@example.com' });
      const patient = await createPatient(app, token, {
        fullName: 'Old Completed Patient',
        phone: '054-800-0002',
      });
      const tt = await createTreatmentType(app, token);
      const tenDaysAgo = new Date(Date.now() - 10 * 24 * 60 * 60 * 1_000).toISOString();
      await createAppointment(app, token, patient.id, tt.id, tenDaysAgo, 'COMPLETED');

      const res = await authed(app, 'get', '/dashboard/action-items', token).expect(200);
      const items = res.body.items as Array<{ type: string; patient: { fullName: string } }>;
      expect(items.some((i) => i.patient.fullName === 'Old Completed Patient')).toBe(false);
    });

    it('G-ISO — tenant isolation', async () => {
      const tokenA = await signupClinic(app, { email: 'iso-ai-a@example.com' });
      const tokenB = await signupClinic(app, { email: 'iso-ai-b@example.com' });
      const patientA = await createPatient(app, tokenA, {
        fullName: 'Clinic A Action Patient',
        phone: '054-810-0001',
      });
      const ttA = await createTreatmentType(app, tokenA);
      const twoDaysAgo = new Date(Date.now() - 2 * 24 * 60 * 60 * 1_000).toISOString();
      await createAppointment(app, tokenA, patientA.id, ttA.id, twoDaysAgo, 'COMPLETED');

      const resB = await authed(app, 'get', '/dashboard/action-items', tokenB).expect(200);
      const namesB = (resB.body.items as Array<{ patient: { fullName: string } }>).map(
        (i) => i.patient.fullName,
      );
      expect(namesB).not.toContain('Clinic A Action Patient');
    });
  });

  // ───────────────────────────────────────────────────────────────────────────
  // GET /dashboard/follow-ups
  // ───────────────────────────────────────────────────────────────────────────

  describe('GET /dashboard/follow-ups', () => {
    it('G1 — 401 without token', async () => {
      await request(app.getHttpServer()).get('/dashboard/follow-ups').expect(401);
    });

    it('?weeks=0 → 400', async () => {
      const token = await signupClinic(app, { email: 'fu-dto-a@example.com' });
      await authed(app, 'get', '/dashboard/follow-ups?weeks=0', token).expect(400);
    });

    it('?weeks=27 → 400', async () => {
      const token = await signupClinic(app, { email: 'fu-dto-b@example.com' });
      await authed(app, 'get', '/dashboard/follow-ups?weeks=27', token).expect(400);
    });

    it('?weeks=abc → 400', async () => {
      const token = await signupClinic(app, { email: 'fu-dto-c@example.com' });
      await authed(app, 'get', '/dashboard/follow-ups?weeks=abc', token).expect(400);
    });

    it('G6 — empty clinic returns { items: [] }', async () => {
      const token = await signupClinic(app, { email: 'empty-followups@example.com' });
      const res = await authed(app, 'get', '/dashboard/follow-ups', token).expect(200);
      expect(res.body.items).toEqual([]);
    });

    it('happy path — patient with completed appt > 4 weeks ago and no future appt appears', async () => {
      const token = await signupClinic(app, { email: 'happy-followups@example.com' });
      const patient = await createPatient(app, token, {
        fullName: 'Long Gone Patient',
        phone: '054-900-0001',
      });
      const tt = await createTreatmentType(app, token);
      const fiveWeeksAgo = new Date(Date.now() - 5 * 7 * 24 * 60 * 60 * 1_000).toISOString();
      await createAppointment(app, token, patient.id, tt.id, fiveWeeksAgo, 'COMPLETED');

      const res = await authed(app, 'get', '/dashboard/follow-ups?weeks=4', token).expect(200);
      const items = res.body.items as Array<{ patient: { fullName: string } }>;
      expect(items.some((i) => i.patient.fullName === 'Long Gone Patient')).toBe(true);
    });

    it('patient with future appointment is excluded from follow-ups', async () => {
      const token = await signupClinic(app, { email: 'excluded-followups@example.com' });
      const patient = await createPatient(app, token, {
        fullName: 'Future Appt Patient',
        phone: '054-900-0002',
      });
      const tt = await createTreatmentType(app, token);
      const fiveWeeksAgo = new Date(Date.now() - 5 * 7 * 24 * 60 * 60 * 1_000).toISOString();
      const nextWeek = new Date(Date.now() + 7 * 24 * 60 * 60 * 1_000).toISOString();
      await createAppointment(app, token, patient.id, tt.id, fiveWeeksAgo, 'COMPLETED');
      await createAppointment(app, token, patient.id, tt.id, nextWeek);

      const res = await authed(app, 'get', '/dashboard/follow-ups?weeks=4', token).expect(200);
      const items = res.body.items as Array<{ patient: { fullName: string } }>;
      expect(items.some((i) => i.patient.fullName === 'Future Appt Patient')).toBe(false);
    });

    it('response items include weeksSinceLastVisit as a non-negative integer', async () => {
      const token = await signupClinic(app, { email: 'weeks-field-followups@example.com' });
      const patient = await createPatient(app, token, {
        fullName: 'Weeks Field Patient',
        phone: '054-900-0003',
      });
      const tt = await createTreatmentType(app, token);
      // Use 6 weeks ago so that endsAt (startsAt + 1h) still rounds to ≥5 weeks via Math.floor
      const sixWeeksAgo = new Date(Date.now() - 6 * 7 * 24 * 60 * 60 * 1_000).toISOString();
      await createAppointment(app, token, patient.id, tt.id, sixWeeksAgo, 'COMPLETED');

      const res = await authed(app, 'get', '/dashboard/follow-ups?weeks=4', token).expect(200);
      const items = res.body.items as Array<{
        weeksSinceLastVisit: number;
        lastVisitAt: string;
        patient: { fullName: string; phoneE164: string };
      }>;
      const item = items.find((i) => i.patient.fullName === 'Weeks Field Patient');
      expect(item).toBeDefined();
      expect(item?.weeksSinceLastVisit).toBeGreaterThanOrEqual(5);
      expect(typeof item?.lastVisitAt).toBe('string');
      expect(item?.patient.phoneE164).toBeTruthy();
    });

    it('G-ISO — tenant isolation', async () => {
      const tokenA = await signupClinic(app, { email: 'iso-fu-a@example.com' });
      const tokenB = await signupClinic(app, { email: 'iso-fu-b@example.com' });
      const patientA = await createPatient(app, tokenA, {
        fullName: 'Clinic A FollowUp Patient',
        phone: '054-910-0001',
      });
      const ttA = await createTreatmentType(app, tokenA);
      const fiveWeeksAgo = new Date(Date.now() - 5 * 7 * 24 * 60 * 60 * 1_000).toISOString();
      await createAppointment(app, tokenA, patientA.id, ttA.id, fiveWeeksAgo, 'COMPLETED');

      const resB = await authed(app, 'get', '/dashboard/follow-ups?weeks=4', tokenB).expect(200);
      const namesB = (resB.body.items as Array<{ patient: { fullName: string } }>).map(
        (i) => i.patient.fullName,
      );
      expect(namesB).not.toContain('Clinic A FollowUp Patient');
    });
  });

  // ───────────────────────────────────────────────────────────────────────────
  // GET /dashboard/birthdays
  // ───────────────────────────────────────────────────────────────────────────

  describe('GET /dashboard/birthdays', () => {
    it('G1 — 401 without token', async () => {
      await request(app.getHttpServer()).get('/dashboard/birthdays').expect(401);
    });

    it('?days=0 → 400', async () => {
      const token = await signupClinic(app, { email: 'bday-dto-a@example.com' });
      await authed(app, 'get', '/dashboard/birthdays?days=0', token).expect(400);
    });

    it('?days=32 → 400', async () => {
      const token = await signupClinic(app, { email: 'bday-dto-b@example.com' });
      await authed(app, 'get', '/dashboard/birthdays?days=32', token).expect(400);
    });

    it('G6 — empty clinic returns { items: [] }', async () => {
      const token = await signupClinic(app, { email: 'empty-birthdays@example.com' });
      const res = await authed(app, 'get', '/dashboard/birthdays', token).expect(200);
      expect(res.body.items).toEqual([]);
    });

    it('patient without dateOfBirth is excluded', async () => {
      const token = await signupClinic(app, { email: 'no-dob-bday@example.com' });
      await createPatient(app, token, { fullName: 'No DOB Patient', phone: '054-920-0001' });

      const res = await authed(app, 'get', '/dashboard/birthdays?days=31', token).expect(200);
      const items = res.body.items as Array<{ patient: { fullName: string } }>;
      expect(items.some((i) => i.patient.fullName === 'No DOB Patient')).toBe(false);
    });

    it('happy path — patient with birthday today appears with correct shape', async () => {
      const token = await signupClinic(app, { email: 'happy-bday@example.com' });
      // Use the clinic's month/day so the birthday always falls in the 7-day window.
      // 1984 is a leap year, so the date is valid on Feb 29 too.
      const today = todayInClinic();
      const dateOfBirth = `1984${today.slice(4)}`;

      await createPatient(app, token, {
        fullName: 'Birthday Patient Today',
        phone: '054-930-0001',
        dateOfBirth,
      });

      const res = await authed(app, 'get', '/dashboard/birthdays?days=7', token).expect(200);
      const items = res.body.items as Array<{
        patient: { fullName: string };
        dateOfBirth: string;
        nextBirthday: string;
        turningAge: number;
      }>;
      const item = items.find((i) => i.patient.fullName === 'Birthday Patient Today');
      expect(item).toBeDefined();
      expect(item?.turningAge).toBeGreaterThan(0);
      expect(item?.dateOfBirth).toBe(dateOfBirth);
      expect(item?.nextBirthday).toBe(today);
    });

    it('patient with birthday outside the window is excluded', async () => {
      const token = await signupClinic(app, { email: 'outside-window-bday@example.com' });
      // Use a birthday 60 days from now — well outside the default 7-day window
      const future = new Date(Date.now() + 60 * 24 * 60 * 60 * 1_000);
      const month = String(future.getUTCMonth() + 1).padStart(2, '0');
      const day = String(future.getUTCDate()).padStart(2, '0');
      const dateOfBirth = `1985-${month}-${day}`;

      await createPatient(app, token, {
        fullName: 'Future Birthday Patient',
        phone: '054-930-0002',
        dateOfBirth,
      });

      const res = await authed(app, 'get', '/dashboard/birthdays?days=7', token).expect(200);
      const items = res.body.items as Array<{ patient: { fullName: string } }>;
      expect(items.some((i) => i.patient.fullName === 'Future Birthday Patient')).toBe(false);
    });

    it('G-ISO — tenant isolation', async () => {
      const tokenA = await signupClinic(app, { email: 'iso-bday-a@example.com' });
      const tokenB = await signupClinic(app, { email: 'iso-bday-b@example.com' });
      const now = new Date();
      const month = String(now.getUTCMonth() + 1).padStart(2, '0');
      const day = String(now.getUTCDate()).padStart(2, '0');
      const dateOfBirth = `1985-${month}-${day}`;

      await createPatient(app, tokenA, {
        fullName: 'Clinic A Birthday Patient',
        phone: '054-940-0001',
        dateOfBirth,
      });

      const resB = await authed(app, 'get', '/dashboard/birthdays?days=7', tokenB).expect(200);
      const namesB = (resB.body.items as Array<{ patient: { fullName: string } }>).map(
        (i) => i.patient.fullName,
      );
      expect(namesB).not.toContain('Clinic A Birthday Patient');
    });
  });
});
