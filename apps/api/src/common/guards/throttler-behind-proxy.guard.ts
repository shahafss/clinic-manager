import { Injectable } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';

import type { ExecutionContext } from '@nestjs/common';
import type { Request } from 'express';

/**
 * Reads the real client IP from x-forwarded-for when the API sits behind
 * Vercel's proxy. Requires Express `trust proxy` to be enabled in main.ts.
 */
@Injectable()
export class ThrottlerBehindProxyGuard extends ThrottlerGuard {
  protected override async getTracker(req: Request): Promise<string> {
    const forwarded = req.ips?.length ? req.ips[0] : req.ip;
    return forwarded ?? 'unknown';
  }

  override async canActivate(context: ExecutionContext): Promise<boolean> {
    if (process.env.NODE_ENV === 'test') return true;
    return super.canActivate(context);
  }
}
