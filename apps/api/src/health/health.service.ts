import { Injectable } from '@nestjs/common';

import type { health } from '@clinic/shared';

@Injectable()
export class HealthService {
  /**
   * Snapshot for the liveness/readiness probe.
   * Now is injected via `getNow` so tests can stub time deterministically
   * (Separation Rule §5.1 — no `new Date()` inside controllers).
   */
  snapshot(getNow: () => Date = () => new Date()): health.HealthResponse {
    return {
      status: 'ok',
      service: '@clinic/api',
      timestamp: getNow().toISOString(),
    };
  }
}
