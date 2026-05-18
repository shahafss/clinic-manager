import { type INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import cookieParser from 'cookie-parser';
import { ZodValidationPipe } from 'nestjs-zod';
import request from 'supertest';

import { AppModule } from '../../../src/app.module';
import { bootTestDatabase, type BootedTestDb } from '../../support/postgres-container';

const SIGNUP_URL = '/auth/signup';

const signupTemplate = {
  clinicName: 'Treatment Types Clinic',
  fullName: 'Owner Practitioner',
  email: 'owner@example.com',
  password: 'Str0ng!Pass99',
  timezone: 'Asia/Jerusalem',
  locale: 'he-IL',
};

const validTreatmentType = {
  name: 'Deep Tissue Massage',
  defaultDurationMin: 60,
  colorHex: '#3B82F6',
  defaultPriceCents: 25000,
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

describe('TreatmentTypes (e2e)', () => {
  let app: INestApplication;
  let db: BootedTestDb;
  let tokenA: string;
  let tokenB: string;

  beforeAll(async () => {
    db = await bootTestDatabase();
    app = await buildApp(db);
    tokenA = await signupClinic(app, 'clinic-a-tt@example.com');
    tokenB = await signupClinic(app, 'clinic-b-tt@example.com');
  });

  afterAll(async () => {
    await app.close();
    await db.stop();
  });

  // ───── Assertion 1: auth guard ─────

  describe('auth guard', () => {
    it('rejects GET /treatment-types without token → 401', async () => {
      await request(app.getHttpServer()).get('/treatment-types').expect(401);
    });

    it('rejects POST /treatment-types without token → 401', async () => {
      await request(app.getHttpServer())
        .post('/treatment-types')
        .send(validTreatmentType)
        .expect(401);
    });

    it('rejects GET /treatment-types/:id with an invalid token → 401', async () => {
      await request(app.getHttpServer())
        .get('/treatment-types/someid')
        .set('Authorization', 'Bearer badtoken')
        .expect(401);
    });
  });

  // ───── Assertion 2: tenant isolation ─────

  describe('tenant isolation', () => {
    let ttIdA: string;

    beforeAll(async () => {
      const res = await authed(app, 'post', '/treatment-types', tokenA)
        .send(validTreatmentType)
        .expect(201);
      ttIdA = res.body.id as string;
    });

    it('clinic B cannot read clinic A treatment type → 404', async () => {
      await authed(app, 'get', `/treatment-types/${ttIdA}`, tokenB).expect(404);
    });

    it('clinic B cannot update clinic A treatment type → 404', async () => {
      await authed(app, 'patch', `/treatment-types/${ttIdA}`, tokenB)
        .send({ name: 'Hijack' })
        .expect(404);
    });

    it('clinic B cannot deactivate clinic A treatment type → 404', async () => {
      await authed(app, 'delete', `/treatment-types/${ttIdA}`, tokenB).expect(404);
    });
  });

  // ───── Assertion 3: DTO validation ─────

  describe('DTO validation', () => {
    it('rejects missing name → 400', async () => {
      await authed(app, 'post', '/treatment-types', tokenA)
        .send({ defaultDurationMin: 60, colorHex: '#AABBCC' })
        .expect(400);
    });

    it('rejects empty name → 400', async () => {
      await authed(app, 'post', '/treatment-types', tokenA)
        .send({ name: '', defaultDurationMin: 60, colorHex: '#AABBCC' })
        .expect(400);
    });

    it('rejects non-positive duration → 400', async () => {
      await authed(app, 'post', '/treatment-types', tokenA)
        .send({ name: 'Bad', defaultDurationMin: 0, colorHex: '#AABBCC' })
        .expect(400);
    });

    it('rejects negative duration → 400', async () => {
      await authed(app, 'post', '/treatment-types', tokenA)
        .send({ name: 'Bad', defaultDurationMin: -10, colorHex: '#AABBCC' })
        .expect(400);
    });

    it('rejects invalid colorHex (no leading #) → 400', async () => {
      await authed(app, 'post', '/treatment-types', tokenA)
        .send({ name: 'Bad', defaultDurationMin: 45, colorHex: 'AABBCC' })
        .expect(400);
    });

    it('rejects invalid colorHex (wrong length) → 400', async () => {
      await authed(app, 'post', '/treatment-types', tokenA)
        .send({ name: 'Bad', defaultDurationMin: 45, colorHex: '#ABC' })
        .expect(400);
    });

    it('rejects negative defaultPriceCents → 400', async () => {
      await authed(app, 'post', '/treatment-types', tokenA)
        .send({ name: 'Bad', defaultDurationMin: 45, colorHex: '#AABBCC', defaultPriceCents: -1 })
        .expect(400);
    });
  });

  // ───── Assertion 4: happy path ─────

  describe('happy path (CRUD round-trip)', () => {
    let createdId: string;

    it('creates a treatment type → 201', async () => {
      const res = await authed(app, 'post', '/treatment-types', tokenA)
        .send({
          name: 'Happy Massage',
          defaultDurationMin: 45,
          colorHex: '#22C55E',
          defaultPriceCents: 30000,
        })
        .expect(201);

      expect(res.body).toMatchObject({
        name: 'Happy Massage',
        defaultDurationMin: 45,
        colorHex: '#22C55E',
        defaultPriceCents: 30000,
        isActive: true,
      });
      expect(typeof res.body.id).toBe('string');
      createdId = res.body.id as string;
    });

    it('lists treatment types and includes the new one → 200', async () => {
      const res = await authed(app, 'get', '/treatment-types', tokenA).expect(200);
      const names: string[] = res.body.map((t: { name: string }) => t.name);
      expect(names).toContain('Happy Massage');
    });

    it('fetches the created treatment type by id → 200', async () => {
      const res = await authed(app, 'get', `/treatment-types/${createdId}`, tokenA).expect(200);
      expect(res.body.id).toBe(createdId);
      expect(res.body.name).toBe('Happy Massage');
    });

    it('updates the treatment type → 200', async () => {
      const res = await authed(app, 'patch', `/treatment-types/${createdId}`, tokenA)
        .send({ name: 'Happy Massage Updated', defaultDurationMin: 60 })
        .expect(200);
      expect(res.body.name).toBe('Happy Massage Updated');
      expect(res.body.defaultDurationMin).toBe(60);
    });

    it('deactivates the treatment type → 200 and isActive becomes false', async () => {
      const res = await authed(app, 'delete', `/treatment-types/${createdId}`, tokenA).expect(200);
      expect(res.body.isActive).toBe(false);
    });

    it('deactivated type does not appear in default list but does with includeInactive=true', async () => {
      const defaultList = await authed(app, 'get', '/treatment-types', tokenA).expect(200);
      const inactiveNames: string[] = defaultList.body.map((t: { name: string }) => t.name);
      expect(inactiveNames).not.toContain('Happy Massage Updated');

      const allList = await authed(
        app,
        'get',
        '/treatment-types?includeInactive=true',
        tokenA,
      ).expect(200);
      const allNames: string[] = allList.body.map((t: { name: string }) => t.name);
      expect(allNames).toContain('Happy Massage Updated');
    });
  });

  // ───── Assertion 5: domain edge cases ─────

  describe('domain edge cases', () => {
    it('duplicate name within the same clinic → 409', async () => {
      await authed(app, 'post', '/treatment-types', tokenA)
        .send({ name: 'Unique Type', defaultDurationMin: 30, colorHex: '#FF0000' })
        .expect(201);

      await authed(app, 'post', '/treatment-types', tokenA)
        .send({ name: 'Unique Type', defaultDurationMin: 45, colorHex: '#00FF00' })
        .expect(409);
    });

    it('duplicate name across different clinics is allowed', async () => {
      await authed(app, 'post', '/treatment-types', tokenA)
        .send({ name: 'Cross Clinic Type', defaultDurationMin: 30, colorHex: '#FF0000' })
        .expect(201);

      await authed(app, 'post', '/treatment-types', tokenB)
        .send({ name: 'Cross Clinic Type', defaultDurationMin: 30, colorHex: '#FF0000' })
        .expect(201);
    });

    it('DELETE sets isActive=false not a hard delete — row still exists via includeInactive', async () => {
      const create = await authed(app, 'post', '/treatment-types', tokenA)
        .send({ name: 'Deactivate Check', defaultDurationMin: 20, colorHex: '#0000FF' })
        .expect(201);
      const id: string = create.body.id as string;

      await authed(app, 'delete', `/treatment-types/${id}`, tokenA).expect(200);

      // Direct fetch still returns the row
      const row = await authed(app, 'get', `/treatment-types/${id}`, tokenA).expect(200);
      expect(row.body.isActive).toBe(false);
    });

    it('clinic signup seeds 3 default treatment types', async () => {
      const freshToken = await signupClinic(app, 'fresh-clinic@example.com');
      const res = await authed(app, 'get', '/treatment-types', freshToken).expect(200);
      expect(res.body).toHaveLength(3);
      const names: string[] = res.body.map((t: { name: string }) => t.name);
      expect(names).toContain('General consultation');
      expect(names).toContain('Cosmetic');
      expect(names).toContain('Pain relief');
    });

    it('treatment type without defaultPriceCents is valid', async () => {
      const res = await authed(app, 'post', '/treatment-types', tokenA)
        .send({ name: 'No Price Type', defaultDurationMin: 30, colorHex: '#CCCCCC' })
        .expect(201);
      expect(res.body.defaultPriceCents).toBeNull();
    });
  });
});
