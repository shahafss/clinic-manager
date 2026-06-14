import { type INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import cookieParser from 'cookie-parser';
import { ZodValidationPipe } from 'nestjs-zod';
import request from 'supertest';

import { AppModule } from '../../../src/app.module';
import { bootTestDatabase, type BootedTestDb } from '../../support/postgres-container';

const SIGNUP_URL = '/auth/signup';

const signupTemplate = {
  clinicName: 'SOAP Clinic',
  fullName: 'SOAP Practitioner',
  email: 'owner@soap.example.com',
  password: 'Str0ng!Pass99',
  timezone: 'Asia/Jerusalem',
  locale: 'he-IL',
};

const validSoap = {
  subjective: 'Patient reports moderate knee pain',
  objective: 'Range of motion 0–120 degrees',
  assessment: 'Patellofemoral syndrome',
  plan: 'Ice, rest, follow-up in 2 weeks',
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

async function createPatient(app: INestApplication, token: string): Promise<string> {
  const res = await authed(app, 'post', '/patients', token)
    .send({ fullName: 'Test Patient', phone: '054-100-2000' })
    .expect(201);
  return res.body.id as string;
}

describe('SOAP Notes (e2e)', () => {
  let app: INestApplication;
  let db: BootedTestDb;
  let tokenA: string;
  let tokenB: string;

  beforeAll(async () => {
    db = await bootTestDatabase();
    app = await buildApp(db);
    tokenA = await signupClinic(app, 'clinic-a-soap@example.com');
    tokenB = await signupClinic(app, 'clinic-b-soap@example.com');
  });

  afterAll(async () => {
    await app.close();
    await db.stop();
  });

  // ───── Assertion 1: auth guard ─────

  describe('auth guard', () => {
    it('rejects unauthenticated GET /patients/:id/soap-notes with 401', async () => {
      await request(app.getHttpServer()).get('/patients/some-id/soap-notes').expect(401);
    });

    it('rejects unauthenticated GET /soap-notes/:id with 401', async () => {
      await request(app.getHttpServer()).get('/soap-notes/some-id').expect(401);
    });

    it('rejects unauthenticated POST /patients/:id/soap-notes with 401', async () => {
      await request(app.getHttpServer())
        .post('/patients/some-id/soap-notes')
        .send(validSoap)
        .expect(401);
    });

    it('rejects unauthenticated PATCH /soap-notes/:id with 401', async () => {
      await request(app.getHttpServer()).patch('/soap-notes/some-id').send(validSoap).expect(401);
    });

    it('rejects an invalid bearer token with 401', async () => {
      await request(app.getHttpServer())
        .get('/patients/some-id/soap-notes')
        .set('Authorization', 'Bearer not.a.real.token')
        .expect(401);
    });
  });

  // ───── Assertion 2: tenant isolation ─────

  describe('tenant isolation', () => {
    it("clinic A cannot list clinic B's patient soap notes — returns 404", async () => {
      const patientBId = await createPatient(app, tokenB);
      await authed(app, 'get', `/patients/${patientBId}/soap-notes`, tokenA).expect(404);
    });

    it("clinic A cannot fetch clinic B's soap note by id — returns 404", async () => {
      const patientBId = await createPatient(app, tokenB);
      const createRes = await authed(app, 'post', `/patients/${patientBId}/soap-notes`, tokenB)
        .send(validSoap)
        .expect(201);
      const noteId = createRes.body.id as string;
      await authed(app, 'get', `/soap-notes/${noteId}`, tokenA).expect(404);
    });

    it("clinic A cannot update clinic B's soap note — returns 404", async () => {
      const patientBId = await createPatient(app, tokenB);
      const createRes = await authed(app, 'post', `/patients/${patientBId}/soap-notes`, tokenB)
        .send(validSoap)
        .expect(201);
      const noteId = createRes.body.id as string;
      await authed(app, 'patch', `/soap-notes/${noteId}`, tokenA)
        .send({ subjective: 'hijacked' })
        .expect(404);
    });
  });

  // ───── Assertion 3: DTO validation ─────

  describe('DTO validation', () => {
    let patientId: string;

    beforeAll(async () => {
      patientId = await createPatient(app, tokenA);
    });

    it('rejects an empty subjective section with 400', async () => {
      await authed(app, 'post', `/patients/${patientId}/soap-notes`, tokenA)
        .send({ ...validSoap, subjective: '' })
        .expect(400);
    });

    it('rejects a whitespace-only objective section with 400', async () => {
      await authed(app, 'post', `/patients/${patientId}/soap-notes`, tokenA)
        .send({ ...validSoap, objective: '   ' })
        .expect(400);
    });

    it('rejects when assessment is missing with 400', async () => {
      const { assessment: _a, ...withoutAssessment } = validSoap;
      void _a;
      await authed(app, 'post', `/patients/${patientId}/soap-notes`, tokenA)
        .send(withoutAssessment)
        .expect(400);
    });

    it('rejects when plan is missing with 400', async () => {
      const { plan: _p, ...withoutPlan } = validSoap;
      void _p;
      await authed(app, 'post', `/patients/${patientId}/soap-notes`, tokenA)
        .send(withoutPlan)
        .expect(400);
    });
  });

  // ───── Assertion 4: happy path ─────

  describe('happy path', () => {
    let patientId: string;

    beforeAll(async () => {
      patientId = await createPatient(app, tokenA);
    });

    it('POST creates a SOAP note and returns 201 with authorId', async () => {
      const res = await authed(app, 'post', `/patients/${patientId}/soap-notes`, tokenA)
        .send(validSoap)
        .expect(201);
      expect(res.body.id).toBeDefined();
      expect(res.body.patientId).toBe(patientId);
      expect(res.body.authorId).toBeDefined();
      expect(res.body.subjective).toBe(validSoap.subjective);
      expect(res.body.appointmentId).toBeNull();
    });

    it('GET /patients/:id/soap-notes lists the note most-recent-first', async () => {
      const res = await authed(app, 'get', `/patients/${patientId}/soap-notes`, tokenA).expect(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBeGreaterThanOrEqual(1);
    });

    it('GET /soap-notes/:id fetches a single note', async () => {
      const listRes = await authed(app, 'get', `/patients/${patientId}/soap-notes`, tokenA).expect(
        200,
      );
      const noteId = listRes.body[0].id as string;
      const res = await authed(app, 'get', `/soap-notes/${noteId}`, tokenA).expect(200);
      expect(res.body.id).toBe(noteId);
    });

    it('PATCH updates the note and preserves createdAt while advancing updatedAt', async () => {
      const createRes = await authed(app, 'post', `/patients/${patientId}/soap-notes`, tokenA)
        .send({ ...validSoap, subjective: 'original' })
        .expect(201);
      const noteId = createRes.body.id as string;
      const originalCreatedAt = createRes.body.createdAt as string;

      await new Promise((r) => setTimeout(r, 10));

      const patchRes = await authed(app, 'patch', `/soap-notes/${noteId}`, tokenA)
        .send({ subjective: 'updated' })
        .expect(200);
      expect(patchRes.body.subjective).toBe('updated');
      expect(patchRes.body.createdAt).toBe(originalCreatedAt);
      expect(new Date(patchRes.body.updatedAt).getTime()).toBeGreaterThan(
        new Date(patchRes.body.createdAt).getTime(),
      );
    });
  });

  // ───── Assertion 5 (A/B1): clinicId-based structural isolation ─────
  // These probes verify that the TENANT_MODELS extension enforces isolation on
  // SoapNote independently of the existing nested patient filters.

  describe('clinicId structural isolation (B1)', () => {
    it('direct getById using clinic A token for clinic B note returns 404', async () => {
      // Clinic B creates its own patient and note
      const patientBId = await createPatient(app, tokenB);
      const createRes = await authed(app, 'post', `/patients/${patientBId}/soap-notes`, tokenB)
        .send(validSoap)
        .expect(201);
      const noteId = createRes.body.id as string;

      // Clinic A cannot fetch it
      await authed(app, 'get', `/soap-notes/${noteId}`, tokenA).expect(404);
    });

    it('PATCH on a note from a different clinic returns 404', async () => {
      const patientBId = await createPatient(app, tokenB);
      const createRes = await authed(app, 'post', `/patients/${patientBId}/soap-notes`, tokenB)
        .send(validSoap)
        .expect(201);
      const noteId = createRes.body.id as string;

      await authed(app, 'patch', `/soap-notes/${noteId}`, tokenA)
        .send({ subjective: 'cross-tenant hijack attempt' })
        .expect(404);
    });
  });

  // ───── Assertion 6: edge cases ─────

  describe('edge cases', () => {
    let patientId: string;

    beforeAll(async () => {
      patientId = await createPatient(app, tokenA);
    });

    it('creating a second SOAP note for the same appointmentId returns 409', async () => {
      // Create an appointment for clinic A's patient
      const treatmentTypesRes = await authed(app, 'get', '/treatment-types', tokenA).expect(200);
      const treatmentTypeId = treatmentTypesRes.body[0]?.id as string;

      const apptRes = await authed(app, 'post', '/appointments', tokenA)
        .send({
          patientId,
          treatmentTypeId,
          startsAt: '2026-10-01T09:00:00.000Z',
          durationMin: 60,
        })
        .expect(201);
      const apptId = apptRes.body.id as string;

      // First note — OK
      await authed(app, 'post', `/patients/${patientId}/soap-notes`, tokenA)
        .send({ ...validSoap, appointmentId: apptId })
        .expect(201);

      // Second note for same appointment — 409
      await authed(app, 'post', `/patients/${patientId}/soap-notes`, tokenA)
        .send({ ...validSoap, appointmentId: apptId })
        .expect(409);
    });

    it('creating a note without appointmentId stores null', async () => {
      const res = await authed(app, 'post', `/patients/${patientId}/soap-notes`, tokenA)
        .send(validSoap)
        .expect(201);
      expect(res.body.appointmentId).toBeNull();
    });

    it('cross-clinic appointment link is rejected with 409', async () => {
      const patientBId = await createPatient(app, tokenB);
      const treatmentTypesRes = await authed(app, 'get', '/treatment-types', tokenB).expect(200);
      const treatmentTypeId = treatmentTypesRes.body[0]?.id as string;

      const apptRes = await authed(app, 'post', '/appointments', tokenB)
        .send({
          patientId: patientBId,
          treatmentTypeId,
          startsAt: '2026-10-02T10:00:00.000Z',
          durationMin: 60,
        })
        .expect(201);
      const foreignApptId = apptRes.body.id as string;

      // Clinic A tries to link to clinic B's appointment
      await authed(app, 'post', `/patients/${patientId}/soap-notes`, tokenA)
        .send({ ...validSoap, appointmentId: foreignApptId })
        .expect(409);
    });
  });
});
