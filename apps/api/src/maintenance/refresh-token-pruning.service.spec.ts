import { RefreshTokenPruningService, PRUNE_WINDOW_MS } from './refresh-token-pruning.service';

import type { PrismaService } from '../database/prisma.service';

const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

describe('RefreshTokenPruningService', () => {
  function makeService(deleteMany: jest.Mock) {
    const prisma = { refreshToken: { deleteMany } } as unknown as PrismaService;
    return new RefreshTokenPruningService(prisma);
  }

  it('calls deleteMany with the correct 30-day window clause', async () => {
    const deleteMany = jest.fn().mockResolvedValue({ count: 3 });
    const service = makeService(deleteMany);

    const before = Date.now();
    await service.pruneExpiredTokens();
    const after = Date.now();

    expect(deleteMany).toHaveBeenCalledTimes(1);
    const { where } = deleteMany.mock.calls[0][0] as {
      where: { OR: Array<{ expiresAt?: { lt: Date }; revokedAt?: { lt: Date } }> };
    };

    expect(where.OR).toHaveLength(2);

    const expiresAtCutoff = where.OR[0]?.expiresAt?.lt.getTime() ?? 0;
    const revokedAtCutoff = where.OR[1]?.revokedAt?.lt.getTime() ?? 0;

    // Cutoff should be approximately now minus 30 days
    expect(expiresAtCutoff).toBeGreaterThanOrEqual(before - THIRTY_DAYS_MS);
    expect(expiresAtCutoff).toBeLessThanOrEqual(after - THIRTY_DAYS_MS + 100);

    expect(revokedAtCutoff).toBeGreaterThanOrEqual(before - THIRTY_DAYS_MS);
    expect(revokedAtCutoff).toBeLessThanOrEqual(after - THIRTY_DAYS_MS + 100);
  });

  it('exports PRUNE_WINDOW_MS equal to 30 days in milliseconds', () => {
    expect(PRUNE_WINDOW_MS).toBe(THIRTY_DAYS_MS);
  });

  it('does not throw when deleteMany returns 0 deletions', async () => {
    const deleteMany = jest.fn().mockResolvedValue({ count: 0 });
    const service = makeService(deleteMany);
    await expect(service.pruneExpiredTokens()).resolves.toBeUndefined();
  });
});
