import { resolveNextPath } from './resolveNextPath';

const FALLBACK = '/dashboard';

describe('resolveNextPath', () => {
  it('returns a same-origin path', () => {
    expect(resolveNextPath('/calendar', FALLBACK)).toBe('/calendar');
  });

  it('keeps the query string and fragment', () => {
    expect(resolveNextPath('/patients?page=2#list', FALLBACK)).toBe('/patients?page=2#list');
  });

  it('strips a leading locale segment', () => {
    expect(resolveNextPath('/en/patients/123', FALLBACK)).toBe('/patients/123');
  });

  it('turns a bare locale path into the root path', () => {
    expect(resolveNextPath('/en', FALLBACK)).toBe('/');
  });

  it('falls back when next is missing or empty', () => {
    expect(resolveNextPath(null, FALLBACK)).toBe(FALLBACK);
    expect(resolveNextPath(undefined, FALLBACK)).toBe(FALLBACK);
    expect(resolveNextPath('', FALLBACK)).toBe(FALLBACK);
  });

  it('falls back for absolute URLs', () => {
    expect(resolveNextPath('https://evil.example/dashboard', FALLBACK)).toBe(FALLBACK);
    expect(resolveNextPath('javascript:alert(1)', FALLBACK)).toBe(FALLBACK);
  });

  it('falls back for a relative path without a leading slash', () => {
    expect(resolveNextPath('dashboard', FALLBACK)).toBe(FALLBACK);
  });

  it('falls back for protocol-relative URLs', () => {
    expect(resolveNextPath('//evil.example', FALLBACK)).toBe(FALLBACK);
  });

  it('falls back for backslash tricks that browsers treat as protocol-relative', () => {
    expect(resolveNextPath('/\\evil.example', FALLBACK)).toBe(FALLBACK);
    expect(resolveNextPath('/patients\\..\\', FALLBACK)).toBe(FALLBACK);
  });

  it('falls back when control characters could hide a protocol-relative URL', () => {
    expect(resolveNextPath('/\t/evil.example', FALLBACK)).toBe(FALLBACK);
    expect(resolveNextPath('/\n/evil.example', FALLBACK)).toBe(FALLBACK);
  });
});
