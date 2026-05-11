import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';

import { PrismaClient } from '@prisma/client';
import { PostgreSqlContainer, type StartedPostgreSqlContainer } from '@testcontainers/postgresql';

/**
 * Boot an ephemeral Postgres for an E2E suite, run Prisma migrations against
 * it, and return a connected client. Tear down via the returned `stop`.
 *
 * Plan §M0 + §5.6 Layer 2: each Jest worker (or each spec, depending on
 * cost) gets a fresh container.
 */
export interface BootedTestDb {
  prisma: PrismaClient;
  databaseUrl: string;
  stop: () => Promise<void>;
}

export async function bootTestDatabase(): Promise<BootedTestDb> {
  const container: StartedPostgreSqlContainer = await new PostgreSqlContainer('postgres:16-alpine')
    .withDatabase('clinic_test')
    .withUsername('clinic')
    .withPassword('clinic')
    .start();

  const databaseUrl = container.getConnectionUri() + '?schema=public';
  process.env.DATABASE_URL = databaseUrl;

  // Run migrations against the ephemeral DB. `prisma migrate deploy` reads
  // DATABASE_URL from the env we just set.
  const schemaPath = resolve(__dirname, '../../../../packages/db/prisma/schema.prisma');
  execFileSync('pnpm', ['exec', 'prisma', 'migrate', 'deploy', `--schema=${schemaPath}`], {
    stdio: 'inherit',
    env: { ...process.env, DATABASE_URL: databaseUrl },
  });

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
