import { type INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import cookieParser from 'cookie-parser';
import { ZodValidationPipe } from 'nestjs-zod';
import request from 'supertest';

import { AppModule } from '../../../src/app.module';
import { bootTestDatabase, type BootedTestDb } from '../../support/postgres-container';

const SIGNUP_URL = '/auth/signup';

const signupTemplate = {
  clinicName: 'Patients Clinic',
  fullName: 'Owner Practitioner',
  email: 'owner@example.com',
  password: 'Str0ng!Pass99',
  timezone: 'Asia/Jerusalem',
  locale: 'he-IL',
};

const validPatient = {
  fullName: 'Alice Cohen',
  phone: '054-123-4567',
  email: 'alice.cohen@example.com',
  mainComplaint: 'Lower back pain',
  notes: 'Prefers morning appointments',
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

/** Signs up a fresh clinic and returns its bearer access token. */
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

describe('Patients (e2e)', () => {
  let app: INestApplication;
  let db: BootedTestDb;
  let tokenA: string;
  let tokenB: string;

  beforeAll(async () => {
    db = await bootTestDatabase();
    app = await buildApp(db);
    tokenA = await signupClinic(app, 'clinic-a@example.com');
    tokenB = await signupClinic(app, 'clinic-b@example.com');
  });

  afterAll(async () => {
    await app.close();
    await db.stop();
  });

  // ───── Assertion 1: auth guard ─────

  describe('auth guard', () => {
    it('rejects an unauthenticated request with 401', async () => {
      await request(app.getHttpServer()).get('/patients').expect(401);
    });

    it('rejects an invalid bearer token with 401', async () => {
      await request(app.getHttpServer())
        .get('/patients')
        .set('Authorization', 'Bearer not.a.real.token')
        .expect(401);
    });
  });

  // ───── Assertion 3: DTO validation ─────

  describe('DTO validation', () => {
    it('rejects a missing fullName with 400', async () => {
      await authed(app, 'post', '/patients', tokenA)
        .send({ phone: validPatient.phone })
        .expect(400);
    });

    it('rejects an invalid phone with 400', async () => {
      await authed(app, 'post', '/patients', tokenA)
        .send({ fullName: 'Bad Phone', phone: 'not-a-phone' })
        .expect(400);
    });

    it('rejects an invalid email with 400', async () => {
      await authed(app, 'post', '/patients', tokenA)
        .send({ fullName: 'Bad Email', phone: validPatient.phone, email: 'nope' })
        .expect(400);
    });
  });

  // ───── Assertion 4: happy-path CRUD round-trip ─────

  describe('CRUD happy path', () => {
    it('creates, reads, lists, and updates a patient', async () => {
      const created = await authed(app, 'post', '/patients', tokenA).send(validPatient).expect(201);

      expect(created.body.id).toBeDefined();
      expect(created.body.fullName).toBe(validPatient.fullName);
      expect(created.body.phoneE164).toBe('+972541234567');
      expect(created.body.email).toBe(validPatient.email);

      const id = created.body.id as string;

      const fetched = await authed(app, 'get', `/patients/${id}`, tokenA).expect(200);
      expect(fetched.body.id).toBe(id);
      expect(fetched.body.mainComplaint).toBe(validPatient.mainComplaint);

      const listed = await authed(app, 'get', '/patients', tokenA).expect(200);
      expect(Array.isArray(listed.body.items)).toBe(true);
      expect(listed.body.items.some((p: { id: string }) => p.id === id)).toBe(true);

      const updated = await authed(app, 'patch', `/patients/${id}`, tokenA)
        .send({ mainComplaint: 'Neck pain', notes: 'Updated note' })
        .expect(200);
      expect(updated.body.mainComplaint).toBe('Neck pain');
      expect(updated.body.notes).toBe('Updated note');
    });
  });

  // ───── Assertion 2: tenant isolation ─────

  describe('tenant isolation', () => {
    let clinicAPatientId: string;

    beforeAll(async () => {
      const res = await authed(app, 'post', '/patients', tokenA)
        .send({ fullName: 'Tenant A Patient', phone: '052-111-2222' })
        .expect(201);
      clinicAPatientId = res.body.id as string;
    });

    it("returns 404 when clinic B reads clinic A's patient", async () => {
      await authed(app, 'get', `/patients/${clinicAPatientId}`, tokenB).expect(404);
    });

    it("returns 404 when clinic B updates clinic A's patient", async () => {
      await authed(app, 'patch', `/patients/${clinicAPatientId}`, tokenB)
        .send({ notes: 'malicious' })
        .expect(404);
    });

    it("returns 404 when clinic B deletes clinic A's patient", async () => {
      await authed(app, 'delete', `/patients/${clinicAPatientId}`, tokenB).expect(404);
    });

    it("returns 404 when clinic B presigns an attachment on clinic A's patient", async () => {
      await authed(app, 'post', `/patients/${clinicAPatientId}/attachments/presign`, tokenB)
        .send({ fileName: 'x.pdf', mimeType: 'application/pdf', sizeBytes: 1024 })
        .expect(404);
    });

    it("returns 404 when clinic B confirms an attachment on clinic A's patient", async () => {
      await authed(app, 'post', `/patients/${clinicAPatientId}/attachments/confirm`, tokenB)
        .send({
          storageKey: `patients/${clinicAPatientId}/abc-x.pdf`,
          fileName: 'x.pdf',
          mimeType: 'application/pdf',
          sizeBytes: 1024,
        })
        .expect(404);
    });

    it("returns 404 when clinic B lists clinic A's patient attachments", async () => {
      await authed(app, 'get', `/patients/${clinicAPatientId}/attachments`, tokenB).expect(404);
    });

    it("excludes clinic A's patients from clinic B's directory", async () => {
      const res = await authed(app, 'get', '/patients', tokenB).expect(200);
      expect(res.body.items.some((p: { id: string }) => p.id === clinicAPatientId)).toBe(false);
    });
  });

  // ───── Assertion 5: domain edge cases ─────

  describe('soft delete', () => {
    it('soft-deletes a patient; a re-fetch returns 404 and it leaves the directory', async () => {
      const created = await authed(app, 'post', '/patients', tokenA)
        .send({ fullName: 'To Be Deleted', phone: '053-444-5555' })
        .expect(201);
      const id = created.body.id as string;

      await authed(app, 'delete', `/patients/${id}`, tokenA).expect(200);
      await authed(app, 'get', `/patients/${id}`, tokenA).expect(404);

      const listed = await authed(app, 'get', '/patients', tokenA).expect(200);
      expect(listed.body.items.some((p: { id: string }) => p.id === id)).toBe(false);
    });
  });

  describe('search and pagination', () => {
    beforeAll(async () => {
      await authed(app, 'post', '/patients', tokenA)
        .send({ fullName: 'Search Target Person', phone: '058-700-8001' })
        .expect(201);
      await authed(app, 'post', '/patients', tokenA)
        .send({ fullName: 'Unrelated Name', phone: '058-700-8002' })
        .expect(201);
    });

    it('matches a partial name case-insensitively', async () => {
      const res = await authed(app, 'get', '/patients?q=search%20target', tokenA).expect(200);
      expect(res.body.items.length).toBeGreaterThan(0);
      expect(
        res.body.items.every((p: { fullName: string }) =>
          p.fullName.toLowerCase().includes('search target'),
        ),
      ).toBe(true);
    });

    it('matches by phone digits', async () => {
      const res = await authed(app, 'get', '/patients?q=7008001', tokenA).expect(200);
      expect(res.body.items.length).toBe(1);
      expect(res.body.items[0].fullName).toBe('Search Target Person');
    });

    it('paginates results', async () => {
      const res = await authed(app, 'get', '/patients?page=1&pageSize=1', tokenA).expect(200);
      expect(res.body.items.length).toBe(1);
      expect(res.body.page).toBe(1);
      expect(res.body.pageSize).toBe(1);
      expect(res.body.total).toBeGreaterThan(1);
    });
  });

  describe('attachment presign', () => {
    let patientId: string;

    beforeAll(async () => {
      const res = await authed(app, 'post', '/patients', tokenA)
        .send({ fullName: 'Attachment Owner', phone: '058-700-9000' })
        .expect(201);
      patientId = res.body.id as string;
    });

    it('issues a presigned upload URL WITHOUT creating a DB row (no phantoms)', async () => {
      const before = await authed(app, 'get', `/patients/${patientId}/attachments`, tokenA).expect(
        200,
      );
      const beforeCount = (before.body as unknown[]).length;

      const res = await authed(app, 'post', `/patients/${patientId}/attachments/presign`, tokenA)
        .send({ fileName: 'scan.pdf', mimeType: 'application/pdf', sizeBytes: 2048 })
        .expect(201);
      expect(typeof res.body.uploadUrl).toBe('string');
      expect(res.body.uploadUrl).toContain('X-Amz-Signature');
      expect(typeof res.body.storageKey).toBe('string');
      expect(res.body.storageKey).toContain(`patients/${patientId}/`);

      // Critical: the attachment list MUST NOT have grown — presign only
      // mints a URL; the DB row appears only after `/confirm` is called.
      const after = await authed(app, 'get', `/patients/${patientId}/attachments`, tokenA).expect(
        200,
      );
      expect((after.body as unknown[]).length).toBe(beforeCount);
    });

    it('rejects a MIME type outside the allowlist with 400', async () => {
      await authed(app, 'post', `/patients/${patientId}/attachments/presign`, tokenA)
        .send({ fileName: 'evil.exe', mimeType: 'application/x-msdownload', sizeBytes: 2048 })
        .expect(400);
    });

    it('rejects a file over the size cap with 400', async () => {
      await authed(app, 'post', `/patients/${patientId}/attachments/presign`, tokenA)
        .send({ fileName: 'huge.pdf', mimeType: 'application/pdf', sizeBytes: 999_999_999 })
        .expect(400);
    });
  });

  describe('attachment confirm (creates DB row only after a real upload)', () => {
    let patientId: string;

    beforeAll(async () => {
      const res = await authed(app, 'post', '/patients', tokenA)
        .send({ fullName: 'Confirm Owner', phone: '058-900-1234' })
        .expect(201);
      patientId = res.body.id as string;
    });

    async function presign(fileName: string): Promise<string> {
      const res = await authed(app, 'post', `/patients/${patientId}/attachments/presign`, tokenA)
        .send({ fileName, mimeType: 'application/pdf', sizeBytes: 2048 })
        .expect(201);
      return res.body.storageKey as string;
    }

    it('creates the DB row and lists the attachment on confirm', async () => {
      const storageKey = await presign('lab.pdf');

      const created = await authed(
        app,
        'post',
        `/patients/${patientId}/attachments/confirm`,
        tokenA,
      )
        .send({ storageKey, fileName: 'lab.pdf', mimeType: 'application/pdf', sizeBytes: 2048 })
        .expect(201);

      expect(created.body.id).toBeDefined();
      expect(created.body.fileName).toBe('lab.pdf');
      expect(created.body.storageKey).toBe(storageKey);

      const listed = await authed(app, 'get', `/patients/${patientId}/attachments`, tokenA).expect(
        200,
      );
      expect(
        (listed.body as Array<{ fileName: string }>).some((a) => a.fileName === 'lab.pdf'),
      ).toBe(true);
    });

    it('rejects confirm with a storageKey that does not belong to the path patient → 400', async () => {
      // Mint a storageKey under a DIFFERENT patient, then try to confirm it
      // under our patient — should be rejected.
      const otherPatient = await authed(app, 'post', '/patients', tokenA)
        .send({ fullName: 'Other Patient', phone: '058-911-1234' })
        .expect(201);
      const foreignKey = `patients/${otherPatient.body.id as string}/abc-evil.pdf`;

      await authed(app, 'post', `/patients/${patientId}/attachments/confirm`, tokenA)
        .send({
          storageKey: foreignKey,
          fileName: 'evil.pdf',
          mimeType: 'application/pdf',
          sizeBytes: 2048,
        })
        .expect(400);
    });

    it('rejects confirm without a token → 401', async () => {
      await request(app.getHttpServer())
        .post(`/patients/${patientId}/attachments/confirm`)
        .send({
          storageKey: `patients/${patientId}/x-y.pdf`,
          fileName: 'y.pdf',
          mimeType: 'application/pdf',
          sizeBytes: 100,
        })
        .expect(401);
    });

    it('rejects confirm payload that violates the MIME allowlist → 400', async () => {
      await authed(app, 'post', `/patients/${patientId}/attachments/confirm`, tokenA)
        .send({
          storageKey: `patients/${patientId}/x-evil.exe`,
          fileName: 'evil.exe',
          mimeType: 'application/x-msdownload',
          sizeBytes: 2048,
        })
        .expect(400);
    });
  });

  describe('attachment download URL', () => {
    let patientId: string;
    let attachmentId: string;

    beforeAll(async () => {
      const patient = await authed(app, 'post', '/patients', tokenA)
        .send({ fullName: 'Download Owner', phone: '058-800-1000' })
        .expect(201);
      patientId = patient.body.id as string;

      // Two-step upload: presign (URL only) → simulate successful PUT → confirm
      // (which creates the DB row). Tests don't actually PUT bytes to MinIO,
      // but the API surface mirrors the real frontend flow.
      const presign = await authed(
        app,
        'post',
        `/patients/${patientId}/attachments/presign`,
        tokenA,
      )
        .send({ fileName: 'lab-results.pdf', mimeType: 'application/pdf', sizeBytes: 4096 })
        .expect(201);

      const confirmed = await authed(
        app,
        'post',
        `/patients/${patientId}/attachments/confirm`,
        tokenA,
      )
        .send({
          storageKey: presign.body.storageKey,
          fileName: 'lab-results.pdf',
          mimeType: 'application/pdf',
          sizeBytes: 4096,
        })
        .expect(201);

      attachmentId = confirmed.body.id as string;
    });

    it('returns a presigned GET URL with response-content-disposition', async () => {
      const res = await authed(
        app,
        'get',
        `/patients/${patientId}/attachments/${attachmentId}/download-url`,
        tokenA,
      ).expect(200);

      expect(typeof res.body.url).toBe('string');
      expect(res.body.url).toContain('X-Amz-Signature');
      expect(res.body.url).toContain('response-content-disposition');
      // The original filename must appear in the disposition so the browser
      // saves the download with the right name.
      expect(decodeURIComponent(res.body.url)).toContain('lab-results.pdf');
    });

    it('rejects an unauthenticated download-url request with 401', async () => {
      await request(app.getHttpServer())
        .get(`/patients/${patientId}/attachments/${attachmentId}/download-url`)
        .expect(401);
    });

    it("returns 404 for clinic B asking for clinic A's attachment", async () => {
      await authed(
        app,
        'get',
        `/patients/${patientId}/attachments/${attachmentId}/download-url`,
        tokenB,
      ).expect(404);
    });

    it('returns 404 for a non-existent attachment id under a real patient', async () => {
      await authed(
        app,
        'get',
        `/patients/${patientId}/attachments/clpkfakefakefakefakefakefake/download-url`,
        tokenA,
      ).expect(404);
    });
  });
});
