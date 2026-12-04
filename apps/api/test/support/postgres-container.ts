import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';

import { PrismaClient } from '@prisma/client';
import { PostgreSqlContainer, type StartedPostgreSqlContainer } from '@testcontainers/postgresql';

import { assertTestDatabaseUrl, setTestEnv } from './test-env';

export interface BootedTestDb {
  prisma: PrismaClient;
  databaseUrl: string;
  stop: () => Promise<void>;
}

const SCHEMA_PATH = resolve(__dirname, '../../../../packages/db/prisma/schema.prisma');

async function bootWithContainer(): Promise<BootedTestDb> {
  const container: StartedPostgreSqlContainer = await new PostgreSqlContainer('postgres:16-alpine')
    .withDatabase('clinic_test')
    .withUsername('clinic')
    .withPassword('clinic')
    .start();

  const databaseUrl = container.getConnectionUri() + '?schema=public';
  process.env.DATABASE_URL = databaseUrl;

  execFileSync(
    'pnpm',
    ['--filter', '@clinic/db', 'exec', 'prisma', 'migrate', 'deploy', `--schema=${SCHEMA_PATH}`],
    {
      stdio: 'inherit',
      env: { ...process.env, DATABASE_URL: databaseUrl },
    },
  );

  const prisma = new PrismaClient({ datasources: { db: { url: databaseUrl } } });
  await prisma.$connect();

  return {
    prisma,
    databaseUrl,
    stop: async () => {
      await prisma.$disconnect();
      await container.stop();
    },
  };
}

async function bootWithLocalDb(): Promise<BootedTestDb> {
  // setTestEnv() already pinned DATABASE_URL to TEST_DATABASE_URL — but defend
  // anyway in case bootWithLocalDb is ever called in isolation.
  const databaseUrl = process.env.DATABASE_URL ?? '';
  assertTestDatabaseUrl(databaseUrl);

  // Run pending migrations against the test DB so its schema matches the
  // current source tree. `migrate deploy` is a no-op when already up to date.
  execFileSync(
    'pnpm',
    ['--filter', '@clinic/db', 'exec', 'prisma', 'migrate', 'deploy', `--schema=${SCHEMA_PATH}`],
    {
      stdio: 'inherit',
      env: { ...process.env, DATABASE_URL: databaseUrl },
    },
  );

  const prisma = new PrismaClient({ datasources: { db: { url: databaseUrl } } });
  await prisma.$connect();

  // Truncate all tables (children before parents) to simulate a clean database.
  await prisma.$transaction([
    prisma.soapNote.deleteMany(),
    prisma.auditLog.deleteMany(),
    prisma.attachment.deleteMany(),
    prisma.appointment.deleteMany(),
    prisma.recurrenceRule.deleteMany(),
    prisma.patient.deleteMany(),
    prisma.treatmentType.deleteMany(),
    prisma.passwordResetToken.deleteMany(),
    prisma.refreshToken.deleteMany(),
    prisma.user.deleteMany(),
    prisma.clinic.deleteMany(),
  ]);

  return {
    prisma,
    databaseUrl,
    stop: async () => {
      await prisma.$disconnect();
    },
  };
}

/**
 * Boot a test database, running Prisma migrations against it.
 * Uses testcontainers (Docker) when available; falls back to the local dev
 * Postgres (set in DATABASE_URL / .env) otherwise.
 */
export async function bootTestDatabase(): Promise<BootedTestDb> {
  setTestEnv();

  try {
    return await bootWithContainer();
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    if (
      msg.includes('container runtime') ||
      msg.includes('Docker') ||
      msg.includes('Reaper') ||
      msg.includes('port 8080')
    ) {
      console.warn('[test] Docker unavailable — falling back to local Postgres');
      return bootWithLocalDb();
    }
    throw err;
  }
}
