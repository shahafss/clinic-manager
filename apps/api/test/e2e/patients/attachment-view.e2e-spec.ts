import { type INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import cookieParser from 'cookie-parser';
import { ZodValidationPipe } from 'nestjs-zod';
import request from 'supertest';

import { AppModule } from '../../../src/app.module';
import { bootTestDatabase, type BootedTestDb } from '../../support/postgres-container';

const SIGNUP_URL = '/auth/signup';

const signupTemplate = {
  clinicName: 'Viewer Clinic',
  fullName: 'Owner Practitioner',
  email: 'owner@example.com',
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
  email: string,
): Promise<{ token: string; userId: string; clinicId: string }> {
  const res = await request(app.getHttpServer())
    .post(SIGNUP_URL)
    .send({ ...signupTemplate, email })
    .expect(201);
  return {
    token: res.body.accessToken as string,
    userId: res.body.user.id as string,
    clinicId: res.body.user.clinicId as string,
  };
}

function authed(
  app: INestApplication,
  method: 'get' | 'post' | 'patch' | 'delete',
  url: string,
  token: string,
) {
  return request(app.getHttpServer())[method](url).set('Authorization', `Bearer ${token}`);
}

async function createAttachment(
  app: INestApplication,
  token: string,
  patientId: string,
  fileName = 'lab-results.pdf',
): Promise<string> {
  const presign = await authed(app, 'post', `/patients/${patientId}/attachments/presign`, token)
    .send({ fileName, mimeType: 'application/pdf', sizeBytes: 4096 })
    .expect(201);
  const confirmed = await authed(app, 'post', `/patients/${patientId}/attachments/confirm`, token)
    .send({
      storageKey: presign.body.storageKey,
      fileName,
      mimeType: 'application/pdf',
      sizeBytes: 4096,
    })
    .expect(201);
  return confirmed.body.id as string;
}

describe('Attachment View URL — PHI viewer (e2e) [M6.1]', () => {
  let app: INestApplication;
  let db: BootedTestDb;
  let tokenA: string;
  let clinicIdA: string;
  let userIdA: string;
  let tokenB: string;
  let clinicIdB: string;
  let patientIdA: string;
  let attachmentIdA: string;

  beforeAll(async () => {
    db = await bootTestDatabase();
    app = await buildApp(db);
    const a = await signupClinic(app, 'view-clinic-a@example.com');
    const b = await signupClinic(app, 'view-clinic-b@example.com');
    tokenA = a.token;
    clinicIdA = a.clinicId;
    userIdA = a.userId;
    tokenB = b.token;
    clinicIdB = b.clinicId;

    const patient = await authed(app, 'post', '/patients', tokenA)
      .send({ fullName: 'Viewer Patient', phone: '058-700-1000' })
      .expect(201);
    patientIdA = patient.body.id as string;
    attachmentIdA = await createAttachment(app, tokenA, patientIdA);
  });

  afterAll(async () => {
    await app.close();
    await db.stop();
  });

  // ───── Assertion 1: auth guard ─────

  describe('auth guard', () => {
    it('rejects an unauthenticated view-url request with 401', async () => {
      await request(app.getHttpServer())
        .get(`/patients/${patientIdA}/attachments/${attachmentIdA}/view-url`)
        .expect(401);
    });

    it('rejects an invalid bearer token with 401', async () => {
      await request(app.getHttpServer())
        .get(`/patients/${patientIdA}/attachments/${attachmentIdA}/view-url`)
        .set('Authorization', 'Bearer not.a.real.token')
        .expect(401);
    });
  });

  // ───── Assertion 3: DTO / not-found validation ─────

  describe('not-found validation', () => {
    it('returns 404 for an unknown attachmentId under a real patient', async () => {
      await authed(
        app,
        'get',
        `/patients/${patientIdA}/attachments/clpkfakefakefakefakefakefake/view-url`,
        tokenA,
      ).expect(404);
    });

    it('returns 404 for an unknown patientId', async () => {
      await authed(
        app,
        'get',
        `/patients/clpkfakepatientfakefakefakefake/attachments/${attachmentIdA}/view-url`,
        tokenA,
      ).expect(404);
    });
  });

  // ───── Assertion 4: happy path + audit ─────

  describe('happy path', () => {
    it('returns a 60s presigned URL WITHOUT response-content-disposition', async () => {
      const res = await authed(
        app,
        'get',
        `/patients/${patientIdA}/attachments/${attachmentIdA}/view-url`,
        tokenA,
      ).expect(200);

      expect(typeof res.body.url).toBe('string');
      expect(res.body.url).toContain('X-Amz-Signature');
      expect(res.body.url).toContain('X-Amz-Expires=60');
      // CRITICAL: the inline-view URL MUST NOT carry the download disposition,
      // otherwise the iframe would trigger a save dialog instead of rendering.
      expect(res.body.url).not.toContain('response-content-disposition');
      expect(res.body.expiresInSeconds).toBe(60);
    });

    it('writes exactly one AuditLog row before returning, with the right shape', async () => {
      // Snapshot count before, request, then snapshot after — the diff is
      // the row written by THIS request.
      const before = await db.prisma.auditLog.count({
        where: { clinicId: clinicIdA, resourceId: attachmentIdA, action: 'ATTACHMENT_VIEW' },
      });

      await authed(
        app,
        'get',
        `/patients/${patientIdA}/attachments/${attachmentIdA}/view-url`,
        tokenA,
      ).expect(200);

      const after = await db.prisma.auditLog.findMany({
        where: { clinicId: clinicIdA, resourceId: attachmentIdA, action: 'ATTACHMENT_VIEW' },
        orderBy: { createdAt: 'desc' },
      });
      expect(after.length).toBe(before + 1);

      const row = after[0];
      if (!row) throw new Error('audit row missing — guarded by length check above');
      expect(row.userId).toBe(userIdA);
      expect(row.clinicId).toBe(clinicIdA);
      expect(row.resourceType).toBe('Attachment');
      expect(row.resourceId).toBe(attachmentIdA);
      expect(row.action).toBe('ATTACHMENT_VIEW');
      // metadata snapshot — fileName + mimeType at minimum
      const metadata = row.metadata as { fileName: string; mimeType: string };
      expect(metadata.fileName).toBe('lab-results.pdf');
      expect(metadata.mimeType).toBe('application/pdf');
    });
  });

  // ───── Assertion 2: tenant isolation ─────

  describe('tenant isolation', () => {
    it("returns 404 when clinic B asks for clinic A's attachment view-url", async () => {
      const beforeB = await db.prisma.auditLog.count({ where: { clinicId: clinicIdB } });
      await authed(
        app,
        'get',
        `/patients/${patientIdA}/attachments/${attachmentIdA}/view-url`,
        tokenB,
      ).expect(404);

      // Critical PHI property: a failed cross-tenant probe MUST NOT pollute
      // either clinic's audit log.
      const afterB = await db.prisma.auditLog.count({ where: { clinicId: clinicIdB } });
      expect(afterB).toBe(beforeB);

      const polluted = await db.prisma.auditLog.count({
        where: { clinicId: clinicIdA, userId: { not: userIdA } },
      });
      expect(polluted).toBe(0);
    });
  });

  // ───── Assertion 5 (B2): ATTACHMENT_DOWNLOAD audit ─────

  describe('ATTACHMENT_DOWNLOAD audit (B2)', () => {
    it('requesting a download URL writes an ATTACHMENT_DOWNLOAD audit row scoped to the correct clinic', async () => {
      const before = await db.prisma.auditLog.count({
        where: { clinicId: clinicIdA, resourceId: attachmentIdA, action: 'ATTACHMENT_DOWNLOAD' },
      });

      await authed(
        app,
        'get',
        `/patients/${patientIdA}/attachments/${attachmentIdA}/download-url`,
        tokenA,
      ).expect(200);

      const after = await db.prisma.auditLog.findMany({
        where: { clinicId: clinicIdA, resourceId: attachmentIdA, action: 'ATTACHMENT_DOWNLOAD' },
      });
      expect(after.length).toBe(before + 1);
      const row = after[after.length - 1];
      if (!row) throw new Error('audit row missing');
      expect(row.clinicId).toBe(clinicIdA);
      expect(row.userId).toBe(userIdA);
    });

    it('download URL request from another clinic does NOT write an audit row for clinic A', async () => {
      const before = await db.prisma.auditLog.count({
        where: { clinicId: clinicIdA, action: 'ATTACHMENT_DOWNLOAD' },
      });

      // Clinic B user tries to download clinic A's attachment — should get 404
      await authed(
        app,
        'get',
        `/patients/${patientIdA}/attachments/${attachmentIdA}/download-url`,
        tokenB,
      ).expect(404);

      const after = await db.prisma.auditLog.count({
        where: { clinicId: clinicIdA, action: 'ATTACHMENT_DOWNLOAD' },
      });
      expect(after).toBe(before);
    });
  });

  // ───── Assertion 6: domain edge cases ─────

  describe('edge cases', () => {
    it('two simultaneous requests produce two distinct audit rows (no dedupe)', async () => {
      const before = await db.prisma.auditLog.count({
        where: { clinicId: clinicIdA, resourceId: attachmentIdA, action: 'ATTACHMENT_VIEW' },
      });

      await Promise.all([
        authed(
          app,
          'get',
          `/patients/${patientIdA}/attachments/${attachmentIdA}/view-url`,
          tokenA,
        ).expect(200),
        authed(
          app,
          'get',
          `/patients/${patientIdA}/attachments/${attachmentIdA}/view-url`,
          tokenA,
        ).expect(200),
      ]);

      const after = await db.prisma.auditLog.count({
        where: { clinicId: clinicIdA, resourceId: attachmentIdA, action: 'ATTACHMENT_VIEW' },
      });
      expect(after).toBe(before + 2);
    });

    it('audit row survives the attachment being deleted (resourceId is plain String, not a FK)', async () => {
      const ephemeralId = await createAttachment(app, tokenA, patientIdA, 'ephemeral.pdf');

      await authed(
        app,
        'get',
        `/patients/${patientIdA}/attachments/${ephemeralId}/view-url`,
        tokenA,
      ).expect(200);

      // Delete the attachment row directly (no public DELETE endpoint in M6.1).
      await db.prisma.attachment.delete({ where: { id: ephemeralId } });

      const surviving = await db.prisma.auditLog.findMany({
        where: { resourceType: 'Attachment', resourceId: ephemeralId, action: 'ATTACHMENT_VIEW' },
      });
      expect(surviving.length).toBe(1);
      const survivingRow = surviving[0];
      if (!survivingRow) throw new Error('surviving audit row missing — guarded by length check');
      expect(survivingRow.clinicId).toBe(clinicIdA);
    });
  });
});
