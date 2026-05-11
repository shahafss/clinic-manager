import { HealthService } from './health.service';

describe('HealthService', () => {
  it('snapshots service info with the injected clock', () => {
    const service = new HealthService();
    const fixedNow = new Date('2026-05-10T12:00:00Z');
    const result = service.snapshot(() => fixedNow);
    expect(result).toEqual({
      status: 'ok',
      service: '@clinic/api',
      timestamp: '2026-05-10T12:00:00.000Z',
    });
  });
});
