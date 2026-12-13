import { DeleteObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { type INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import cookieParser from 'cookie-parser';
import { ZodValidationPipe } from 'nestjs-zod';
import request from 'supertest';

import { AppModule } from '../../../src/app.module';
import { bootTestDatabase, type BootedTestDb } from '../../support/postgres-container';

const SIGNUP_URL = '/auth/signup';

const signupTemplate = {
  clinicName: 'Delete Clinic',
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

describe('Attachment delete (e2e) [017]', () => {
  let app: INestApplication;
  let db: BootedTestDb;
  let tokenA: string;
  let clinicIdA: string;
  let userIdA: string;
  let tokenB: string;
  let clinicIdB: string;
  let patientIdA: string;
  let otherPatientIdA: string;

  const deleteUrl = (patientId: string, attachmentId: string): string =>
    `/patients/${patientId}/attachments/${attachmentId}`;

  const deleteAuditCount = (attachmentId?: string): Promise<number> =>
    db.prisma.auditLog.count({
      where: {
        action: 'ATTACHMENT_DELETE',
        ...(attachmentId !== undefined && { resourceId: attachmentId }),
      },
    });

  const createPatient = async (token: string, fullName: string, phone: string): Promise<string> => {
    const res = await authed(app, 'post', '/patients', token).send({ fullName, phone }).expect(201);
    return res.body.id as string;
  };

  beforeAll(async () => {
    db = await bootTestDatabase();
    app = await buildApp(db);
    const a = await signupClinic(app, 'delete-clinic-a@example.com');
    const b = await signupClinic(app, 'delete-clinic-b@example.com');
    tokenA = a.token;
    clinicIdA = a.clinicId;
    userIdA = a.userId;
    tokenB = b.token;
    clinicIdB = b.clinicId;

    patientIdA = await createPatient(tokenA, 'Delete Patient', '058-700-2000');
    otherPatientIdA = await createPatient(tokenA, 'Other Patient', '058-700-2001');
  });

  afterAll(async () => {
    await app.close();
    await db.stop();
  });

  describe('auth', () => {
    it('rejects a request without a token with 401 and leaves the row unchanged', async () => {
      const id = await createAttachment(app, tokenA, patientIdA, 'auth-none.pdf');
      await request(app.getHttpServer()).delete(deleteUrl(patientIdA, id)).expect(401);
      const row = await db.prisma.attachment.findUnique({ where: { id } });
      expect(row?.deletedAt).toBeNull();
      expect(await deleteAuditCount(id)).toBe(0);
    });

    it('rejects an invalid bearer token with 401', async () => {
      const id = await createAttachment(app, tokenA, patientIdA, 'auth-bad.pdf');
      await request(app.getHttpServer())
        .delete(deleteUrl(patientIdA, id))
        .set('Authorization', 'Bearer not.a.real.token')
        .expect(401);
      const row = await db.prisma.attachment.findUnique({ where: { id } });
      expect(row?.deletedAt).toBeNull();
    });
  });

  describe('not-found validation', () => {
    it('returns 404 for an unknown attachmentId under a real patient', async () => {
      const res = await authed(
        app,
        'delete',
        deleteUrl(patientIdA, 'clpkfakefakefakefakefakefake'),
        tokenA,
      ).expect(404);
      expect(res.body.message).toBe('Attachment not found');
    });

    it('returns 404 for malformed attachment and patient ids and writes no audit row', async () => {
      const id = await createAttachment(app, tokenA, patientIdA, 'malformed.pdf');
      const before = await deleteAuditCount();
      await authed(app, 'delete', deleteUrl(patientIdA, 'not-a-cuid'), tokenA).expect(404);
      await authed(app, 'delete', deleteUrl('not-a-cuid', id), tokenA).expect(404);
      expect(await deleteAuditCount()).toBe(before);
      const row = await db.prisma.attachment.findUnique({ where: { id } });
      expect(row?.deletedAt).toBeNull();
    });

    it('returns 404 for an unknown patient id', async () => {
      const id = await createAttachment(app, tokenA, patientIdA, 'unknown-patient.pdf');
      const res = await authed(
        app,
        'delete',
        deleteUrl('clpkfakepatientfakefakefakefake', id),
        tokenA,
      ).expect(404);
      expect(res.body.message).toBe('Patient not found');
      const row = await db.prisma.attachment.findUnique({ where: { id } });
      expect(row?.deletedAt).toBeNull();
    });

    it("returns 404 for another patient's attachment of the same clinic and leaves it unchanged", async () => {
      const id = await createAttachment(app, tokenA, otherPatientIdA, 'other-patient.pdf');
      const res = await authed(app, 'delete', deleteUrl(patientIdA, id), tokenA).expect(404);
      expect(res.body.message).toBe('Attachment not found');
      const row = await db.prisma.attachment.findUnique({ where: { id } });
      expect(row?.deletedAt).toBeNull();
      expect(await deleteAuditCount(id)).toBe(0);
    });

    it('returns 404 for an already deleted attachment and keeps exactly one audit row', async () => {
      const id = await createAttachment(app, tokenA, patientIdA, 'twice.pdf');
      await authed(app, 'delete', deleteUrl(patientIdA, id), tokenA).expect(204);
      const res = await authed(app, 'delete', deleteUrl(patientIdA, id), tokenA).expect(404);
      expect(res.body.message).toBe('Attachment not found');
      expect(await deleteAuditCount(id)).toBe(1);
    });
  });

  describe('tenant isolation', () => {
    it("returns 404 when clinic B deletes clinic A's attachment; nothing changes", async () => {
      const id = await createAttachment(app, tokenA, patientIdA, 'tenant.pdf');
      const beforeB = await db.prisma.auditLog.count({ where: { clinicId: clinicIdB } });

      await authed(app, 'delete', deleteUrl(patientIdA, id), tokenB).expect(404);

      const row = await db.prisma.attachment.findUnique({ where: { id } });
      expect(row?.deletedAt).toBeNull();
      expect(await deleteAuditCount(id)).toBe(0);
      expect(await db.prisma.auditLog.count({ where: { clinicId: clinicIdB } })).toBe(beforeB);
    });
  });

  describe('happy path', () => {
    it('deletes a document: 204, list, view/download 404, row, audit, stored object untouched', async () => {
      const keepId = await createAttachment(app, tokenA, patientIdA, 'keep.pdf');
      const id = await createAttachment(app, tokenA, patientIdA, 'to-delete.pdf');
      const rowBefore = await db.prisma.attachment.findUnique({ where: { id } });
      if (!rowBefore) throw new Error('attachment row missing before delete');

      const s3Send = jest.spyOn(S3Client.prototype, 'send');

      const res = await authed(app, 'delete', deleteUrl(patientIdA, id), tokenA).expect(204);
      expect(res.body).toEqual({});
      expect(res.text).toBe('');

      // list: gone, the other remains
      const list = await authed(app, 'get', `/patients/${patientIdA}/attachments`, tokenA).expect(
        200,
      );
      expect(list.body).not.toEqual(expect.arrayContaining([expect.objectContaining({ id })]));
      expect(list.body).toEqual(expect.arrayContaining([expect.objectContaining({ id: keepId })]));

      // view-url and download-url: 404, and no new view/download audit rows
      const accessAuditBefore = await db.prisma.auditLog.count({
        where: { resourceId: id, action: { in: ['ATTACHMENT_VIEW', 'ATTACHMENT_DOWNLOAD'] } },
      });
      await authed(app, 'get', `${deleteUrl(patientIdA, id)}/view-url`, tokenA).expect(404);
      await authed(app, 'get', `${deleteUrl(patientIdA, id)}/download-url`, tokenA).expect(404);
      const accessAuditAfter = await db.prisma.auditLog.count({
        where: { resourceId: id, action: { in: ['ATTACHMENT_VIEW', 'ATTACHMENT_DOWNLOAD'] } },
      });
      expect(accessAuditAfter).toBe(accessAuditBefore);

      // database: row kept, deletedAt set, storageKey unchanged (stored object not touched)
      const rowAfter = await db.prisma.attachment.findUnique({ where: { id } });
      expect(rowAfter).not.toBeNull();
      expect(rowAfter?.deletedAt).toBeInstanceOf(Date);
      // every column except deletedAt is unchanged
      expect({ ...rowAfter, deletedAt: null }).toEqual(rowBefore);
      // the stored object is not touched: no object-store delete was sent
      expect(s3Send.mock.calls.some(([command]) => command instanceof DeleteObjectCommand)).toBe(
        false,
      );

      // the other document is untouched
      const keepRow = await db.prisma.attachment.findUnique({ where: { id: keepId } });
      expect(keepRow?.deletedAt).toBeNull();

      // audit: exactly one ATTACHMENT_DELETE row with the right shape
      const audit = await db.prisma.auditLog.findMany({
        where: { action: 'ATTACHMENT_DELETE', resourceId: id },
      });
      expect(audit).toHaveLength(1);
      const row = audit[0];
      if (!row) throw new Error('audit row missing — guarded by length check above');
      expect(row.clinicId).toBe(clinicIdA);
      expect(row.userId).toBe(userIdA);
      expect(row.resourceType).toBe('Attachment');
      expect(row.resourceId).toBe(id);
      expect(row.metadata).toMatchObject({
        fileName: 'to-delete.pdf',
        mimeType: 'application/pdf',
        patientId: patientIdA,
        ipAddress: expect.any(String),
      });
      expect(row.metadata).toHaveProperty('userAgent');
    });
  });
});
