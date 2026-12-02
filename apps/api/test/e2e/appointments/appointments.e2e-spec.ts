import { type INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import cookieParser from 'cookie-parser';
import { ZodValidationPipe } from 'nestjs-zod';
import request from 'supertest';

import { AppModule } from '../../../src/app.module';
import { bootTestDatabase, type BootedTestDb } from '../../support/postgres-container';

const SIGNUP_URL = '/auth/signup';

const signupTemplate = {
  clinicName: 'Appointments Test Clinic',
  fullName: 'Test Practitioner',
  email: 'owner@appts.example.com',
  password: 'Str0ng!Pass99',
  timezone: 'Asia/Jerusalem',
  locale: 'he-IL',
};

const validPatient = {
  fullName: 'Dana Cohen',
  phone: '054-111-2233',
  email: 'dana@example.com',
};

// Fixed date; no past-date validation exists
const DAY = '2026-09-01';

function at(hour: number, min = 0): string {
  return `${DAY}T${String(hour).padStart(2, '0')}:${String(min).padStart(2, '0')}:00.000Z`;
}

async function buildApp(db: BootedTestDb): Promise<INestApplication> {
  const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
  const app = moduleRef.createNestApplication({ logger: false });
  app.use(cookieParser());
  app.useGlobalPipes(new ZodValidationPipe());
  await app.init();
  void db;
  return app;
}

async function signupClinic(app: INestApplication, email: string): Promise<string> {
  const res = await request(app.getHttpServer())
    .post(SIGNUP_URL)
    .send({ ...signupTemplate, email })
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

describe('Appointments (e2e)', () => {
  let app: INestApplication;
  let db: BootedTestDb;
  let tokenA: string;
  let tokenB: string;
  let patientAId: string;
  let patientA2Id: string;
  let treatmentTypeAId: string;
  let patientBId: string;
  let treatmentTypeBId: string;

  beforeAll(async () => {
    db = await bootTestDatabase();
    app = await buildApp(db);

    tokenA = await signupClinic(app, 'clinic-a-appts@example.com');
    tokenB = await signupClinic(app, 'clinic-b-appts@example.com');

    // Create patients for clinic A
    const patientA = await authed(app, 'post', '/patients', tokenA).send(validPatient).expect(201);
    patientAId = patientA.body.id as string;

    const patientA2 = await authed(app, 'post', '/patients', tokenA)
      .send({ fullName: 'Yael Levi', phone: '054-777-6655', email: 'yael@example.com' })
      .expect(201);
    patientA2Id = patientA2.body.id as string;

    // Get a seeded treatment type for clinic A
    const ttA = await authed(app, 'get', '/treatment-types', tokenA).expect(200);
    treatmentTypeAId = ttA.body[0].id as string;

    // Create a patient for clinic B
    const patientB = await authed(app, 'post', '/patients', tokenB)
      .send({ ...validPatient, email: 'dana-b@example.com', phone: '054-999-8877' })
      .expect(201);
    patientBId = patientB.body.id as string;

    // Get a seeded treatment type for clinic B
    const ttB = await authed(app, 'get', '/treatment-types', tokenB).expect(200);
    treatmentTypeBId = ttB.body[0].id as string;
  });

  afterAll(async () => {
    await app.close();
    await db.stop();
  });

  // ───── Assertion 1: auth guard ─────

  describe('auth guard', () => {
    it('rejects GET /appointments without token → 401', async () => {
      await request(app.getHttpServer())
        .get(`/appointments?from=${at(0)}&to=${at(23)}`)
        .expect(401);
    });

    it('rejects POST /appointments without token → 401', async () => {
      await request(app.getHttpServer()).post('/appointments').send({}).expect(401);
    });

    it('rejects GET /appointments/:id without token → 401', async () => {
      await request(app.getHttpServer()).get('/appointments/some-id').expect(401);
    });

    it('rejects PATCH /appointments/:id without token → 401', async () => {
      await request(app.getHttpServer()).patch('/appointments/some-id').send({}).expect(401);
    });

    it('rejects DELETE /appointments/:id without token → 401', async () => {
      await request(app.getHttpServer()).delete('/appointments/some-id').expect(401);
    });
  });

  // ───── Assertion 2: tenant isolation ─────

  describe('tenant isolation', () => {
    let apptBId: string;

    beforeAll(async () => {
      const res = await authed(app, 'post', '/appointments', tokenB)
        .send({
          patientId: patientBId,
          treatmentTypeId: treatmentTypeBId,
          startsAt: at(8),
          durationMin: 60,
        })
        .expect(201);
      apptBId = res.body.id as string;
    });

    it('clinic A cannot read clinic B appointment via GET /:id → 404', async () => {
      await authed(app, 'get', `/appointments/${apptBId}`, tokenA).expect(404);
    });

    it('clinic A cannot patch clinic B appointment → 404', async () => {
      await authed(app, 'patch', `/appointments/${apptBId}`, tokenA)
        .send({ durationMin: 30 })
        .expect(404);
    });

    it('clinic A cannot post status change on clinic B appointment → 404', async () => {
      await authed(app, 'post', `/appointments/${apptBId}/status`, tokenA)
        .send({ status: 'CONFIRMED' })
        .expect(404);
    });

    it('clinic A cannot delete clinic B appointment → 404', async () => {
      await authed(app, 'delete', `/appointments/${apptBId}`, tokenA).expect(404);
    });

    it('clinic B appointments do not appear in clinic A list', async () => {
      const res = await authed(
        app,
        'get',
        `/appointments?from=${at(0)}&to=${at(23)}`,
        tokenA,
      ).expect(200);
      const ids = (res.body as Array<{ id: string }>).map((a) => a.id);
      expect(ids).not.toContain(apptBId);
    });
  });

  // ───── Assertion 3: DTO validation ─────

  describe('DTO validation', () => {
    it('rejects endsAt <= startsAt (durationMin = 0) → 400', async () => {
      await authed(app, 'post', '/appointments', tokenA)
        .send({
          patientId: patientAId,
          treatmentTypeId: treatmentTypeAId,
          startsAt: at(10),
          durationMin: 0,
        })
        .expect(400);
    });

    it('rejects missing patientId → 400', async () => {
      await authed(app, 'post', '/appointments', tokenA)
        .send({ treatmentTypeId: treatmentTypeAId, startsAt: at(10), durationMin: 60 })
        .expect(400);
    });

    it('rejects missing treatmentTypeId → 400', async () => {
      await authed(app, 'post', '/appointments', tokenA)
        .send({ patientId: patientAId, startsAt: at(10), durationMin: 60 })
        .expect(400);
    });

    it('rejects an unknown status value → 400', async () => {
      await authed(app, 'post', '/appointments', tokenA)
        .send({
          patientId: patientAId,
          treatmentTypeId: treatmentTypeAId,
          startsAt: at(10),
          durationMin: 60,
          status: 'BOGUS_STATUS',
        })
        .expect(400);
    });

    it('rejects missing from/to on list endpoint → 400', async () => {
      await authed(app, 'get', '/appointments', tokenA).expect(400);
    });
  });

  // ───── Assertion 4: happy-path CRUD round-trip ─────

  describe('CRUD happy path', () => {
    let createdId: string;

    it('creates a one-off appointment → 201 with correct shape', async () => {
      const res = await authed(app, 'post', '/appointments', tokenA)
        .send({
          patientId: patientAId,
          treatmentTypeId: treatmentTypeAId,
          startsAt: at(14),
          durationMin: 60,
          notes: 'First session',
        })
        .expect(201);

      expect(res.body.id).toBeDefined();
      expect(res.body.patientId).toBe(patientAId);
      expect(res.body.treatmentTypeId).toBe(treatmentTypeAId);
      expect(res.body.status).toBe('SCHEDULED');
      expect(res.body.notes).toBe('First session');
      createdId = res.body.id as string;
    });

    it('lists the appointment in the correct time window', async () => {
      const res = await authed(
        app,
        'get',
        `/appointments?from=${at(0)}&to=${at(23)}`,
        tokenA,
      ).expect(200);
      const ids = (res.body as Array<{ id: string }>).map((a) => a.id);
      expect(ids).toContain(createdId);
    });

    it('fetches the appointment by id', async () => {
      const res = await authed(app, 'get', `/appointments/${createdId}`, tokenA).expect(200);
      expect(res.body.id).toBe(createdId);
    });

    it('reschedules the appointment via PATCH → 200', async () => {
      const res = await authed(app, 'patch', `/appointments/${createdId}`, tokenA)
        .send({ startsAt: at(15), durationMin: 45 })
        .expect(200);
      expect(new Date(res.body.startsAt as string).getUTCHours()).toBe(15);
    });

    it('transitions the appointment to CONFIRMED → 200', async () => {
      const res = await authed(app, 'post', `/appointments/${createdId}/status`, tokenA)
        .send({ status: 'CONFIRMED' })
        .expect(200);
      expect(res.body.status).toBe('CONFIRMED');
    });

    it('soft-deletes the appointment via DELETE → 200, then it is gone', async () => {
      await authed(app, 'delete', `/appointments/${createdId}`, tokenA).expect(200);
      // A soft-deleted appointment is excluded from all tenant reads
      await authed(app, 'get', `/appointments/${createdId}`, tokenA).expect(404);
    });
  });

  // ───── Assertion 5: edge cases ─────

  describe('edge cases', () => {
    it('rejects a double-booking on POST → 409', async () => {
      // Create appointment at 10:00–11:00
      await authed(app, 'post', '/appointments', tokenA)
        .send({
          patientId: patientAId,
          treatmentTypeId: treatmentTypeAId,
          startsAt: at(10),
          durationMin: 60,
        })
        .expect(201);

      // Overlap: 10:30–11:30 → 409
      await authed(app, 'post', '/appointments', tokenA)
        .send({
          patientId: patientAId,
          treatmentTypeId: treatmentTypeAId,
          startsAt: at(10, 30),
          durationMin: 60,
        })
        .expect(409);
    });

    it('rejects a double-booking on PATCH reschedule → 409', async () => {
      // Create at 11:00–12:00
      const occupying = await authed(app, 'post', '/appointments', tokenA)
        .send({
          patientId: patientAId,
          treatmentTypeId: treatmentTypeAId,
          startsAt: at(11),
          durationMin: 60,
        })
        .expect(201);

      // Create a second appointment at 13:00–14:00
      const movable = await authed(app, 'post', '/appointments', tokenA)
        .send({
          patientId: patientAId,
          treatmentTypeId: treatmentTypeAId,
          startsAt: at(13),
          durationMin: 60,
        })
        .expect(201);

      void occupying;

      // Try to move the second one into the first one's slot → 409
      await authed(app, 'patch', `/appointments/${movable.body.id as string}`, tokenA)
        .send({ startsAt: at(11, 30), durationMin: 60 })
        .expect(409);
    });

    it('allows back-to-back appointments (exact shared boundary) → 201', async () => {
      // 10:00–11:00 already occupies that hour; 11:00–12:00 should succeed
      await authed(app, 'post', '/appointments', tokenA)
        .send({
          patientId: patientAId,
          treatmentTypeId: treatmentTypeAId,
          startsAt: at(16),
          durationMin: 60,
        })
        .expect(201);

      await authed(app, 'post', '/appointments', tokenA)
        .send({
          patientId: patientAId,
          treatmentTypeId: treatmentTypeAId,
          startsAt: at(17),
          durationMin: 60,
        })
        .expect(201);
    });

    it('allows any status transition (no state machine) → 200', async () => {
      const appt = await authed(app, 'post', '/appointments', tokenA)
        .send({
          patientId: patientAId,
          treatmentTypeId: treatmentTypeAId,
          startsAt: at(18),
          durationMin: 30,
        })
        .expect(201);
      const id = appt.body.id as string;

      // SCHEDULED → CANCELLED
      await authed(app, 'post', `/appointments/${id}/status`, tokenA)
        .send({ status: 'CANCELLED' })
        .expect(200);

      // CANCELLED → COMPLETED — previously rejected by the state machine, now permitted
      const res = await authed(app, 'post', `/appointments/${id}/status`, tokenA)
        .send({ status: 'COMPLETED' })
        .expect(200);
      expect(res.body.status).toBe('COMPLETED');
    });

    it('allows updating patientId via PATCH → 200, response reflects new patient', async () => {
      const appt = await authed(app, 'post', '/appointments', tokenA)
        .send({
          patientId: patientAId,
          treatmentTypeId: treatmentTypeAId,
          startsAt: '2026-09-02T09:00:00.000Z',
          durationMin: 30,
        })
        .expect(201);
      const id = appt.body.id as string;

      const updated = await authed(app, 'patch', `/appointments/${id}`, tokenA)
        .send({ patientId: patientA2Id })
        .expect(200);

      expect(updated.body.patientId).toBe(patientA2Id);

      // Subsequent GET confirms the change persisted
      const fetched = await authed(app, 'get', `/appointments/${id}`, tokenA).expect(200);
      expect(fetched.body.patientId).toBe(patientA2Id);
    });

    it('rejects a patientId belonging to a different clinic → 404', async () => {
      const appt = await authed(app, 'post', '/appointments', tokenA)
        .send({
          patientId: patientAId,
          treatmentTypeId: treatmentTypeAId,
          startsAt: '2026-09-03T09:00:00.000Z',
          durationMin: 30,
        })
        .expect(201);

      // patientBId belongs to clinic B — the tenant extension hides it from clinic A
      await authed(app, 'patch', `/appointments/${appt.body.id as string}`, tokenA)
        .send({ patientId: patientBId })
        .expect(404);
    });

    it('creates a recurring appointment and returns rule + occurrences', async () => {
      const res = await authed(app, 'post', '/appointments', tokenA)
        .send({
          patientId: patientAId,
          treatmentTypeId: treatmentTypeAId,
          startsAt: '2026-10-01T09:00:00.000Z',
          durationMin: 60,
          recurrence: 'RRULE:FREQ=WEEKLY;COUNT=4',
        })
        .expect(201);

      expect(res.body.rule).toBeDefined();
      expect(res.body.rule.rrule).toBe('RRULE:FREQ=WEEKLY;COUNT=4');
      expect(Array.isArray(res.body.occurrences)).toBe(true);
      expect((res.body.occurrences as unknown[]).length).toBeGreaterThan(0);
    });

    it('rejects a recurring series whose 3rd occurrence conflicts → 409 and saves nothing', async () => {
      // Existing appointment on the 3rd weekly slot (2026-11-15), overlapping 09:30–10:30
      const blocker = await authed(app, 'post', '/appointments', tokenA)
        .send({
          patientId: patientAId,
          treatmentTypeId: treatmentTypeAId,
          startsAt: '2026-11-15T09:30:00.000Z',
          durationMin: 60,
        })
        .expect(201);

      // Series 2026-11-01, 11-08, 11-15, 11-22 at 09:00–10:00: the 3rd overlaps the blocker
      await authed(app, 'post', '/appointments', tokenA)
        .send({
          patientId: patientAId,
          treatmentTypeId: treatmentTypeAId,
          startsAt: '2026-11-01T09:00:00.000Z',
          durationMin: 60,
          recurrence: 'RRULE:FREQ=WEEKLY;COUNT=4',
        })
        .expect(409);

      const list = await authed(
        app,
        'get',
        '/appointments?from=2026-10-31T00:00:00.000Z&to=2026-12-01T00:00:00.000Z',
        tokenA,
      ).expect(200);
      const ids = (list.body as Array<{ id: string }>).map((a) => a.id);
      expect(ids).toEqual([blocker.body.id as string]);

      const ruleCount = await db.prisma.recurrenceRule.count({
        where: {
          rrule: 'RRULE:FREQ=WEEKLY;COUNT=4',
          startsAt: new Date('2026-11-01T09:00:00.000Z'),
        },
      });
      expect(ruleCount).toBe(0);
    });

    it('does not let a CANCELLED appointment block a recurring series → 201', async () => {
      const cancelled = await authed(app, 'post', '/appointments', tokenA)
        .send({
          patientId: patientAId,
          treatmentTypeId: treatmentTypeAId,
          startsAt: '2026-12-15T09:30:00.000Z',
          durationMin: 60,
        })
        .expect(201);
      await authed(app, 'post', `/appointments/${cancelled.body.id as string}/status`, tokenA)
        .send({ status: 'CANCELLED' })
        .expect(200);

      const res = await authed(app, 'post', '/appointments', tokenA)
        .send({
          patientId: patientAId,
          treatmentTypeId: treatmentTypeAId,
          startsAt: '2026-12-01T09:00:00.000Z',
          durationMin: 60,
          recurrence: 'RRULE:FREQ=WEEKLY;COUNT=4',
        })
        .expect(201);

      expect((res.body.occurrences as unknown[]).length).toBe(4);

      // 4 occurrences plus the untouched cancelled row
      const list = await authed(
        app,
        'get',
        '/appointments?from=2026-12-01T00:00:00.000Z&to=2026-12-23T00:00:00.000Z',
        tokenA,
      ).expect(200);
      expect((list.body as unknown[]).length).toBe(5);
    });
  });
});
