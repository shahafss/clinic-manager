/**
 * Default test-database URL — separate `clinic_test` database on the same
 * local Postgres so test runs never touch the dev `clinic` database.
 * Override with `TEST_DATABASE_URL` if your local setup differs.
 */
const DEFAULT_TEST_DATABASE_URL =
  'postgresql://clinic:clinic@localhost:5432/clinic_test?schema=public';

/**
 * Asserts a DATABASE_URL points at a *test* database. Refuses anything that
 * could plausibly be the dev or production DB, so a misconfigured CI or a
 * misfired local run can never wipe real data.
 */
export function assertTestDatabaseUrl(url: string): void {
  if (!/_test(\?|$)/.test(url) && !/\/clinic_test/.test(url)) {
    throw new Error(
      `Refusing to run tests against a non-test database.\n` +
        `Got DATABASE_URL=${url}\n` +
        `Set TEST_DATABASE_URL to a URL whose database name ends in "_test" ` +
        `(default: ${DEFAULT_TEST_DATABASE_URL}).`,
    );
  }
}

/**
 * Sets the minimum required environment variables for E2E tests so that
 * ConfigService doesn't throw when the real .env isn't in the test CWD,
 * and — critically — forces `DATABASE_URL` to the test database so the
 * NestJS app (and its `PrismaService`) never connects to the dev DB.
 */
export function setTestEnv(): void {
  process.env.NODE_ENV = 'test';

  // The dev `.env` likely defines `DATABASE_URL=…/clinic`. We unconditionally
  // overwrite it with the test URL: test runs MUST go through `clinic_test`.
  const testDatabaseUrl = process.env.TEST_DATABASE_URL ?? DEFAULT_TEST_DATABASE_URL;
  assertTestDatabaseUrl(testDatabaseUrl);
  process.env.DATABASE_URL = testDatabaseUrl;

  // Always override JWT secrets in test: the .env placeholder is intentionally
  // short and would fail the min-32 env validation added in 009-A/A5.
  process.env.JWT_ACCESS_SECRET = 'test-access-secret-min-32-bytes-11111111';
  process.env.JWT_REFRESH_SECRET = 'test-refresh-secret-min-32-bytes-22222222';
  process.env.JWT_ACCESS_TTL_SECONDS ??= '900';
  process.env.JWT_REFRESH_TTL_SECONDS ??= '2592000';
  process.env.LOG_LEVEL ??= 'silent';
}
