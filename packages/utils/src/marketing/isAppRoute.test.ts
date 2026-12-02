import { isAppRoute } from './isAppRoute';

const SEGMENTS = ['dashboard', 'calendar', 'patients'] as const;

describe('isAppRoute', () => {
  it('matches an exact segment', () => {
    expect(isAppRoute('/dashboard', SEGMENTS)).toBe(true);
  });

  it('matches a nested path', () => {
    expect(isAppRoute('/patients/abc/edit', SEGMENTS)).toBe(true);
  });

  it('matches a trailing slash', () => {
    expect(isAppRoute('/calendar/', SEGMENTS)).toBe(true);
  });

  it('does not match a prefix lookalike', () => {
    expect(isAppRoute('/dashboards', SEGMENTS)).toBe(false);
  });

  it('does not match the root', () => {
    expect(isAppRoute('/', SEGMENTS)).toBe(false);
  });

  it('returns false for an empty segment list', () => {
    expect(isAppRoute('/dashboard', [])).toBe(false);
  });
});
