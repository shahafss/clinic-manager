/**
 * Seed script — local development convenience only (never run in production).
 *
 * Creates a demo organization and a member account so `pnpm dev` lands on
 * a populated dashboard.
 *
 * Demo login: demo@boilerplate.test / DemoPass123!
 */
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// bcrypt hash (cost 12) of "DemoPass123!" — matches the API's BCRYPT_COST.
const DEMO_PASSWORD_HASH = '$2b$12$3bjmvk3ubVS1U7lU.LxsZeeoZ.k7jUGHIKS4Hw4Jb8FpQ41e7c/ea';

async function main(): Promise<void> {
  const org = await prisma.organization.create({
    data: {
      name: 'Demo Organization',
      users: {
        create: {
          email: 'demo@boilerplate.test',
          passwordHash: DEMO_PASSWORD_HASH,
          fullName: 'Demo Member',
        },
      },
    },
  });

  // eslint-disable-next-line no-console
  console.warn(`[seed] created organization "${org.name}" with demo user (demo@boilerplate.test).`);
}

main()
  .catch((err) => {
    // eslint-disable-next-line no-console
    console.error(err);
    process.exit(1);
  })
  .finally(() => {
    void prisma.$disconnect();
  });
