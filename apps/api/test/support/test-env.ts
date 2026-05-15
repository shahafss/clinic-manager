/**
 * Sets the minimum required environment variables for E2E tests so that
 * ConfigService doesn't throw when the real .env isn't in the test CWD.
 * Call before building the NestJS test module.
 */
export function setTestEnv(): void {
  process.env.NODE_ENV = 'test';
  // DATABASE_URL is overridden by bootTestDatabase() when using testcontainers.
  // Fall back to the local dev DB for specs that don't spin up a container.
  process.env.DATABASE_URL ??= 'postgresql://clinic:clinic@localhost:5432/clinic?schema=public';
  process.env.JWT_ACCESS_SECRET ??= 'test-access-secret-min-32-bytes-11111111';
  process.env.JWT_REFRESH_SECRET ??= 'test-refresh-secret-min-32-bytes-2222222';
  process.env.JWT_ACCESS_TTL_SECONDS ??= '900';
  process.env.JWT_REFRESH_TTL_SECONDS ??= '2592000';
  process.env.COOKIE_SECURE ??= 'false';
  process.env.LOG_LEVEL ??= 'silent';
}
