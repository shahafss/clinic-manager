import { PINO_REDACT_CONFIG, serializeLoggedRequest } from './pino.config';

describe('PINO_REDACT_CONFIG', () => {
  it('redacts authorization header', () => {
    expect(PINO_REDACT_CONFIG.paths).toContain('req.headers.authorization');
  });

  it('redacts cookie header', () => {
    expect(PINO_REDACT_CONFIG.paths).toContain('req.headers.cookie');
  });

  it('redacts referer header', () => {
    expect(PINO_REDACT_CONFIG.paths).toContain('req.headers.referer');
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

describe('serializeLoggedRequest', () => {
  it('strips the query string from the logged URL', () => {
    expect(serializeLoggedRequest({ method: 'GET', url: '/patients?q=Dana%20Cohen' })).toEqual({
      method: 'GET',
      url: '/patients',
    });
  });

  it('drops the parsed query', () => {
    expect(serializeLoggedRequest({ url: '/patients', query: { q: 'Dana Cohen' } })).toEqual({
      url: '/patients',
    });
  });

  it('keeps a request without a URL as it is, minus the query', () => {
    expect(serializeLoggedRequest({ id: 'req-1', query: { q: 'Dana' } })).toEqual({ id: 'req-1' });
  });
});
