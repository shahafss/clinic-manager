import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';

import { PrismaService } from '../database/prisma.service';

export const PRUNE_WINDOW_MS = 30 * 24 * 60 * 60 * 1000;

@Injectable()
export class RefreshTokenPruningService {
  private readonly logger = new Logger(RefreshTokenPruningService.name);

  constructor(private readonly prisma: PrismaService) {}

  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
  async pruneExpiredTokens(): Promise<void> {
    const cutoff = new Date(Date.now() - PRUNE_WINDOW_MS);
    const { count } = await this.prisma.refreshToken.deleteMany({
      where: {
        OR: [{ expiresAt: { lt: cutoff } }, { revokedAt: { lt: cutoff } }],
      },
    });
    this.logger.verbose(`Pruned ${count} expired/revoked refresh tokens`);
  }
}
