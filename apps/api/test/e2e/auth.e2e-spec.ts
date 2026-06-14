import { type INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import cookieParser from 'cookie-parser';
import { ZodValidationPipe } from 'nestjs-zod';
import request from 'supertest';

import { AppModule } from '../../src/app.module';
import { bootTestDatabase, type BootedTestDb } from '../support/postgres-container';

const SIGNUP_URL = '/auth/signup';
const LOGIN_URL = '/auth/login';
const REFRESH_URL = '/auth/refresh';
const LOGOUT_URL = '/auth/logout';
const ME_URL = '/auth/me';

const validSignup = {
  clinicName: 'Test Clinic',
  fullName: 'Alice Smith',
  email: 'alice@example.com',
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
  void db; // DATABASE_URL env is set by bootTestDatabase
  return app;
}

describe('Auth (e2e)', () => {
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

  // ───── signup ─────

  describe('POST /auth/signup', () => {
    it('happy path: creates clinic + user and returns access token', async () => {
      const res = await request(app.getHttpServer()).post(SIGNUP_URL).send(validSignup).expect(201);

      expect(res.body.accessToken).toBeDefined();
      expect(res.body.expiresInSeconds).toBe(900);
      expect(res.body.user.email).toBe(validSignup.email);
      expect(res.body.user.fullName).toBe(validSignup.fullName);
      expect(res.body.user.role).toBe('PRACTITIONER');
      expect(res.body.user.clinicId).toBeDefined();

      const cookies = res.headers['set-cookie'] as string[] | undefined;
      expect(Array.isArray(cookies)).toBe(true);
      expect(cookies?.some((c) => c.startsWith('refresh_token='))).toBe(true);
      expect(cookies?.some((c) => c.startsWith('is_logged_in=true'))).toBe(true);
      expect(cookies?.find((c) => c.startsWith('is_logged_in='))?.toLowerCase()).not.toContain(
        'httponly',
      );
    });

    it('duplicate email returns 409', async () => {
      await request(app.getHttpServer())
        .post(SIGNUP_URL)
        .send({ ...validSignup, email: 'dup@example.com' })
        .expect(201);

      await request(app.getHttpServer())
        .post(SIGNUP_URL)
        .send({ ...validSignup, email: 'dup@example.com' })
        .expect(409);
    });

    it('weak password returns 400', async () => {
      await request(app.getHttpServer())
        .post(SIGNUP_URL)
        .send({ ...validSignup, email: 'weak@example.com', password: 'short' })
        .expect(400);
    });

    it('invalid email returns 400', async () => {
      await request(app.getHttpServer())
        .post(SIGNUP_URL)
        .send({ ...validSignup, email: 'not-an-email' })
        .expect(400);
    });
  });

  // ───── login ─────

  describe('POST /auth/login', () => {
    const loginEmail = 'bob@example.com';

    beforeAll(async () => {
      await request(app.getHttpServer())
        .post(SIGNUP_URL)
        .send({ ...validSignup, email: loginEmail });
    });

    it('happy path: returns access token + sets refresh cookie', async () => {
      const res = await request(app.getHttpServer())
        .post(LOGIN_URL)
        .send({ email: loginEmail, password: validSignup.password })
        .expect(200);

      expect(res.body.accessToken).toBeDefined();
      expect(res.body.user.email).toBe(loginEmail);

      const cookies = res.headers['set-cookie'] as string[] | undefined;
      expect(cookies?.some((c) => c.startsWith('refresh_token='))).toBe(true);
      expect(cookies?.some((c) => c.startsWith('is_logged_in=true'))).toBe(true);
    });

    it('wrong password returns 401', async () => {
      await request(app.getHttpServer())
        .post(LOGIN_URL)
        .send({ email: loginEmail, password: 'WrongPassword99' })
        .expect(401);
    });

    it('locked account returns 401 after 5 failures', async () => {
      const lockedEmail = 'lockme@example.com';
      await request(app.getHttpServer())
        .post(SIGNUP_URL)
        .send({ ...validSignup, email: lockedEmail });

      for (let i = 0; i < 5; i++) {
        await request(app.getHttpServer())
          .post(LOGIN_URL)
          .send({ email: lockedEmail, password: 'WrongPassword99' });
      }

      const res = await request(app.getHttpServer())
        .post(LOGIN_URL)
        .send({ email: lockedEmail, password: validSignup.password })
        .expect(401);

      expect(res.body.message).toContain('locked');
    });
  });

  // ───── refresh ─────

  describe('POST /auth/refresh', () => {
    let refreshCookie: string;
    let accessToken: string;

    beforeAll(async () => {
      const res = await request(app.getHttpServer())
        .post(SIGNUP_URL)
        .send({ ...validSignup, email: 'refresh@example.com' });

      accessToken = res.body.accessToken as string;
      const cookies = res.headers['set-cookie'] as unknown as string[];
      refreshCookie = cookies.find((c) => c.startsWith('refresh_token='))!;
    });

    it('rotation: exchanges old cookie for new access token + new cookie', async () => {
      const res = await request(app.getHttpServer())
        .post(REFRESH_URL)
        .set('Cookie', refreshCookie)
        .expect(200);

      expect(res.body.accessToken).toBeDefined();
      expect(res.body.accessToken).not.toBe(accessToken);

      const newCookies = res.headers['set-cookie'] as unknown as string[];
      expect(newCookies?.some((c) => c.startsWith('refresh_token='))).toBe(true);
      expect(newCookies?.some((c) => c.startsWith('is_logged_in=true'))).toBe(true);
    });

    it('rotation grace: replaying a just-rotated cookie within the window returns a fresh session', async () => {
      // The original cookie was rotated moments ago (previous test), so it is
      // inside the grace window. A rapid-reload / concurrent replay must NOT be
      // treated as theft — it returns a working session instead of a 401.
      const res = await request(app.getHttpServer())
        .post(REFRESH_URL)
        .set('Cookie', refreshCookie)
        .expect(200);

      expect(res.body.accessToken).toBeDefined();
      const newCookies = res.headers['set-cookie'] as unknown as string[];
      expect(newCookies?.some((c) => c.startsWith('refresh_token='))).toBe(true);
    });

    it('reuse-detection: replaying a cookie revoked outside the grace window revokes the family', async () => {
      // Age this user's already-rotated tokens past the grace window to simulate
      // a genuine stale replay (token theft), then replay the original cookie.
      const { PrismaService } = await import('../../src/database/prisma.service');
      const prisma = app.get(PrismaService);
      const refreshUser = await prisma.user.findUniqueOrThrow({
        where: { email: 'refresh@example.com' },
      });
      await prisma.refreshToken.updateMany({
        where: { userId: refreshUser.id, revokedAt: { not: null } },
        data: { revokedAt: new Date(0) },
      });

      await request(app.getHttpServer()).post(REFRESH_URL).set('Cookie', refreshCookie).expect(401);

      // Family revocation: the latest (live) sibling for this user is dead too.
      const live = await prisma.refreshToken.findFirst({
        where: { userId: refreshUser.id, revokedAt: null },
      });
      expect(live).toBeNull();
    });

    it('missing cookie returns 401', async () => {
      await request(app.getHttpServer()).post(REFRESH_URL).expect(401);
    });
  });

  // ───── refresh under extreme concurrency (rapid F5 / multi-tab) ─────

  describe('POST /auth/refresh — concurrent replays', () => {
    it('serializes simultaneous refreshes of the same cookie without revoking the session', async () => {
      const signupRes = await request(app.getHttpServer())
        .post(SIGNUP_URL)
        .send({ ...validSignup, email: 'concurrent@example.com' });
      const cookies = signupRes.headers['set-cookie'] as unknown as string[];
      const cookie = cookies.find((c) => c.startsWith('refresh_token='))!;

      // Fire several refreshes of the SAME cookie at once (rapid F5). The row
      // lock makes one rotate and the rest hit the grace branch — none should
      // cascade into reuse detection (401) and kill the session.
      const responses = await Promise.all(
        Array.from({ length: 6 }, () =>
          request(app.getHttpServer()).post(REFRESH_URL).set('Cookie', cookie),
        ),
      );

      expect(responses.every((r) => r.status === 200)).toBe(true);

      // The session is intact: at least one live token remains for the user.
      const { PrismaService } = await import('../../src/database/prisma.service');
      const prisma = app.get(PrismaService);
      const user = await prisma.user.findUniqueOrThrow({
        where: { email: 'concurrent@example.com' },
      });
      const liveCount = await prisma.refreshToken.count({
        where: { userId: user.id, revokedAt: null },
      });
      expect(liveCount).toBeGreaterThan(0);
    });
  });

  // ───── logout ─────

  describe('POST /auth/logout', () => {
    it('clears the refresh cookie', async () => {
      const loginRes = await request(app.getHttpServer())
        .post(SIGNUP_URL)
        .send({ ...validSignup, email: 'logout@example.com' });

      const cookies = loginRes.headers['set-cookie'] as unknown as string[];
      const cookie = cookies.find((c) => c.startsWith('refresh_token='))!;

      const logoutRes = await request(app.getHttpServer())
        .post(LOGOUT_URL)
        .set('Cookie', cookie)
        .expect(204);

      const logoutCookies = logoutRes.headers['set-cookie'] as string[] | undefined;
      const clearedRefresh = logoutCookies?.find((c) => c.startsWith('refresh_token='));
      expect(clearedRefresh).toMatch(/refresh_token=;/);
      const clearedIndicator = logoutCookies?.find((c) => c.startsWith('is_logged_in='));
      expect(clearedIndicator).toMatch(/is_logged_in=;/);
    });
  });

  // ───── time-boxed lockout ─────

  describe('time-boxed lockout (A3)', () => {
    it('account unlocks after the 15-minute window expires', async () => {
      const email = 'lockout-window@example.com';
      await request(app.getHttpServer())
        .post(SIGNUP_URL)
        .send({ ...validSignup, email });

      // Exhaust the attempt budget
      for (let i = 0; i < 5; i++) {
        await request(app.getHttpServer())
          .post(LOGIN_URL)
          .send({ email, password: 'WrongPassword99' });
      }

      // Confirm locked
      await request(app.getHttpServer())
        .post(LOGIN_URL)
        .send({ email, password: validSignup.password })
        .expect(401);

      // Back-date lockedAt past the 15-minute window directly in the DB
      const { PrismaService } = await import('../../src/database/prisma.service');
      const prismaToken = app.get(PrismaService);
      await prismaToken.user.update({
        where: { email },
        data: { lockedAt: new Date(Date.now() - 16 * 60 * 1000) },
      });

      // Login should now succeed and reset the counter
      const res = await request(app.getHttpServer())
        .post(LOGIN_URL)
        .send({ email, password: validSignup.password })
        .expect(200);
      expect(res.body.accessToken).toBeDefined();
    });
  });

  // ───── /auth/me ─────

  describe('GET /auth/me', () => {
    let token: string;

    beforeAll(async () => {
      const res = await request(app.getHttpServer())
        .post(SIGNUP_URL)
        .send({ ...validSignup, email: 'me@example.com' });
      token = res.body.accessToken as string;
    });

    it('returns profile when authenticated', async () => {
      const res = await request(app.getHttpServer())
        .get(ME_URL)
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      expect(res.body.email).toBe('me@example.com');
      expect(res.body.role).toBe('PRACTITIONER');
    });

    it('guard probe: unauthenticated request returns 401', async () => {
      await request(app.getHttpServer()).get(ME_URL).expect(401);
    });

    it('guard probe: invalid token returns 401', async () => {
      await request(app.getHttpServer())
        .get(ME_URL)
        .set('Authorization', 'Bearer invalid.token.here')
        .expect(401);
    });
  });
});
