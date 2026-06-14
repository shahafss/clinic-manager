import { PINO_REDACT_CONFIG } from './pino.config';

describe('PINO_REDACT_CONFIG', () => {
  it('redacts authorization header', () => {
    expect(PINO_REDACT_CONFIG.paths).toContain('req.headers.authorization');
  });

  it('redacts cookie header', () => {
    expect(PINO_REDACT_CONFIG.paths).toContain('req.headers.cookie');
  });

  it('redacts set-cookie response header', () => {
    expect(PINO_REDACT_CONFIG.paths).toContain('res.headers["set-cookie"]');
  });

  it('redacts password fields', () => {
    expect(PINO_REDACT_CONFIG.paths).toContain('*.password');
  });

  it('redacts accessToken fields', () => {
    expect(PINO_REDACT_CONFIG.paths).toContain('*.accessToken');
  });

  it('redacts refreshToken fields', () => {
    expect(PINO_REDACT_CONFIG.paths).toContain('*.refreshToken');
  });

  it('uses [REDACTED] as the censor value', () => {
    expect(PINO_REDACT_CONFIG.censor).toBe('[REDACTED]');
  });
});
