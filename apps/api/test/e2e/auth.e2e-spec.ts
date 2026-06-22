import { type ExecutionContext, type INestApplication } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Test } from '@nestjs/testing';
import cookieParser from 'cookie-parser';
import { ZodValidationPipe } from 'nestjs-zod';
import request from 'supertest';

import { AppModule } from '../../src/app.module';
import { AuthService, type GoogleProfile } from '../../src/auth/auth.service';
import { PrismaService } from '../../src/database/prisma.service';
import { bootTestDatabase, type BootedTestDb } from '../support/postgres-container';

const SIGNUP_URL = '/auth/signup';
const LOGIN_URL = '/auth/login';
const REFRESH_URL = '/auth/refresh';
const LOGOUT_URL = '/auth/logout';
const ME_URL = '/auth/me';
const FORGOT_URL = '/auth/forgot-password';
const RESET_URL = '/auth/reset-password';
const GOOGLE_CALLBACK_URL = '/auth/google/callback';

// Mutable profile injected by the stubbed Google guard (a real OAuth round-trip
// to Google is impossible in E2E). Set it before hitting the callback route.
let stubbedGoogleProfile: GoogleProfile | null = null;

const validSignup = {
  organizationName: 'Test Organization',
  fullName: 'Alice Smith',
  email: 'alice@example.com',
  password: 'Str0ng!Pass99',
  timezone: 'UTC',
  locale: 'en-US',
};

async function buildApp(db: BootedTestDb): Promise<INestApplication> {
  // AuthGuard('google') is memoized by @nestjs/passport, so this reference is
  // the same class the controller uses — overriding it stubs the OAuth handshake
  // and lets us inject a fake Google profile via req.user.
  const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
    .overrideGuard(AuthGuard('google'))
    .useValue({
      canActivate: (ctx: ExecutionContext): boolean => {
        const req = ctx.switchToHttp().getRequest<{ user?: GoogleProfile }>();
        if (stubbedGoogleProfile) req.user = stubbedGoogleProfile;
        return true;
      },
    })
    .compile();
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
      expect(res.body.user.role).toBe('MEMBER');
      expect(res.body.user.organizationId).toBeDefined();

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
      expect(res.body.role).toBe('MEMBER');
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

  // ───── forgot-password (T019) ─────

  describe('POST /auth/forgot-password', () => {
    const knownEmail = 'forgot-known@example.com';

    beforeAll(async () => {
      await request(app.getHttpServer())
        .post(SIGNUP_URL)
        .send({ ...validSignup, email: knownEmail });
    });

    it('returns 204 and creates a reset token for a known email', async () => {
      await request(app.getHttpServer()).post(FORGOT_URL).send({ email: knownEmail }).expect(204);

      const prisma = app.get(PrismaService);
      const user = await prisma.user.findUniqueOrThrow({ where: { email: knownEmail } });
      const tokens = await prisma.passwordResetToken.findMany({ where: { userId: user.id } });
      expect(tokens.length).toBeGreaterThanOrEqual(1);
    });

    it('returns an identical 204 for an unknown email (no enumeration)', async () => {
      await request(app.getHttpServer())
        .post(FORGOT_URL)
        .send({ email: 'nobody-here@example.com' })
        .expect(204);

      const prisma = app.get(PrismaService);
      const ghost = await prisma.user.findUnique({ where: { email: 'nobody-here@example.com' } });
      expect(ghost).toBeNull();
    });

    it('invalid email returns 400', async () => {
      await request(app.getHttpServer())
        .post(FORGOT_URL)
        .send({ email: 'not-an-email' })
        .expect(400);
    });
  });

  // ───── reset-password (T020) ─────

  describe('POST /auth/reset-password', () => {
    const newPassword = 'N3w!Passw0rd99';

    // Each test gets a fresh, unique user so no cross-test cleanup is needed.
    async function freshUser(): Promise<{ email: string; refreshCookie: string }> {
      const email = `reset-${Date.now()}-${Math.random().toString(36).slice(2)}@example.com`;
      const res = await request(app.getHttpServer())
        .post(SIGNUP_URL)
        .send({ ...validSignup, email });
      const cookies = res.headers['set-cookie'] as unknown as string[];
      const refreshCookie = cookies.find((c) => c.startsWith('refresh_token='))!;
      return { email, refreshCookie };
    }

    it('happy path: consumes the token, sets the new password, revokes old sessions', async () => {
      const { email, refreshCookie } = await freshUser();
      const token = await app.get(AuthService).createPasswordResetToken(email);
      expect(token).toBeTruthy();

      await request(app.getHttpServer())
        .post(RESET_URL)
        .send({ token, password: newPassword })
        .expect(204);

      // New password works …
      await request(app.getHttpServer())
        .post(LOGIN_URL)
        .send({ email, password: newPassword })
        .expect(200);

      // … old password no longer does.
      await request(app.getHttpServer())
        .post(LOGIN_URL)
        .send({ email, password: validSignup.password })
        .expect(401);

      // … and the pre-reset refresh session was revoked.
      await request(app.getHttpServer()).post(REFRESH_URL).set('Cookie', refreshCookie).expect(401);

      const prisma = app.get(PrismaService);
      const user = await prisma.user.findUniqueOrThrow({ where: { email } });
      const usedToken = await prisma.passwordResetToken.findFirst({ where: { userId: user.id } });
      expect(usedToken?.usedAt).not.toBeNull();
    });

    it('rejects a reused (already consumed) token with 400', async () => {
      const { email } = await freshUser();
      const token = await app.get(AuthService).createPasswordResetToken(email);
      await request(app.getHttpServer())
        .post(RESET_URL)
        .send({ token, password: newPassword })
        .expect(204);

      await request(app.getHttpServer())
        .post(RESET_URL)
        .send({ token, password: 'Another!Pass99' })
        .expect(400);
    });

    it('rejects an expired token with 400', async () => {
      const { email } = await freshUser();
      const token = await app.get(AuthService).createPasswordResetToken(email);
      const prisma = app.get(PrismaService);
      const user = await prisma.user.findUniqueOrThrow({ where: { email } });
      await prisma.passwordResetToken.updateMany({
        where: { userId: user.id },
        data: { expiresAt: new Date(0) },
      });

      await request(app.getHttpServer())
        .post(RESET_URL)
        .send({ token, password: newPassword })
        .expect(400);
    });

    it('rejects an unknown token with 400', async () => {
      await request(app.getHttpServer())
        .post(RESET_URL)
        .send({ token: 'deadbeef-not-a-real-token', password: newPassword })
        .expect(400);
    });

    it('rejects a weak password with 400 (DTO validation)', async () => {
      const { email } = await freshUser();
      const token = await app.get(AuthService).createPasswordResetToken(email);
      await request(app.getHttpServer())
        .post(RESET_URL)
        .send({ token, password: 'short' })
        .expect(400);
    });
  });

  // ───── Google OAuth callback (T021) ─────

  describe('GET /auth/google/callback', () => {
    afterEach(() => {
      stubbedGoogleProfile = null;
    });

    it('new user: creates organization + user (no password), sets cookies, redirects to /dashboard', async () => {
      stubbedGoogleProfile = {
        googleId: 'google-new-001',
        email: 'google-new@example.com',
        fullName: 'Google Newcomer',
      };

      const res = await request(app.getHttpServer()).get(GOOGLE_CALLBACK_URL).expect(302);

      expect(res.headers.location).toBe('http://localhost:3000/dashboard');
      const cookies = res.headers['set-cookie'] as string[] | undefined;
      expect(cookies?.some((c) => c.startsWith('refresh_token='))).toBe(true);
      expect(cookies?.some((c) => c.startsWith('is_logged_in=true'))).toBe(true);

      const prisma = app.get(PrismaService);
      const user = await prisma.user.findUniqueOrThrow({
        where: { email: 'google-new@example.com' },
      });
      expect(user.googleId).toBe('google-new-001');
      expect(user.passwordHash).toBeNull();
    });

    it('returning user: same googleId reuses the account without creating a duplicate', async () => {
      stubbedGoogleProfile = {
        googleId: 'google-returning-002',
        email: 'google-returning@example.com',
        fullName: 'Google Returner',
      };

      await request(app.getHttpServer()).get(GOOGLE_CALLBACK_URL).expect(302);
      await request(app.getHttpServer()).get(GOOGLE_CALLBACK_URL).expect(302);

      const prisma = app.get(PrismaService);
      const users = await prisma.user.findMany({
        where: { email: 'google-returning@example.com' },
      });
      expect(users).toHaveLength(1);
    });

    it('links Google to an existing password account by verified email (no new organization)', async () => {
      const email = 'google-link@example.com';
      await request(app.getHttpServer())
        .post(SIGNUP_URL)
        .send({ ...validSignup, email });

      const prisma = app.get(PrismaService);
      const before = await prisma.user.findUniqueOrThrow({ where: { email } });
      expect(before.googleId).toBeNull();
      const orgCountBefore = await prisma.organization.count();

      stubbedGoogleProfile = { googleId: 'google-link-003', email, fullName: 'Linked User' };
      await request(app.getHttpServer()).get(GOOGLE_CALLBACK_URL).expect(302);

      const after = await prisma.user.findUniqueOrThrow({ where: { email } });
      expect(after.id).toBe(before.id);
      expect(after.googleId).toBe('google-link-003');
      const orgCountAfter = await prisma.organization.count();
      expect(orgCountAfter).toBe(orgCountBefore);
    });

    it('redirects to /login?error=oauth when the profile is unusable', async () => {
      // No stubbed profile → req.user is undefined → loginWithGoogle throws → error redirect.
      stubbedGoogleProfile = null;

      const res = await request(app.getHttpServer()).get(GOOGLE_CALLBACK_URL).expect(302);
      expect(res.headers.location).toBe('http://localhost:3000/login?error=oauth');
    });
  });
});
