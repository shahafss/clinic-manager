/**
 * Single Prisma client used by apps/api (and any future workers).
 * Re-exports keep call sites stable when the generated client moves.
 */
import { PrismaClient } from '@prisma/client';

export { PrismaClient };
export type { Prisma } from '@prisma/client';

let singleton: PrismaClient | undefined;

export function getPrismaClient(): PrismaClient {
  if (!singleton) {
    singleton = new PrismaClient({
      log: process.env.NODE_ENV === 'development' ? ['query', 'warn', 'error'] : ['warn', 'error'],
    });
  }
  return singleton;
}

export async function disconnectPrisma(): Promise<void> {
  if (singleton) {
    await singleton.$disconnect();
    singleton = undefined;
  }
}
