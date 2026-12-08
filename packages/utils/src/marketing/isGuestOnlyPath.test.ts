import { isGuestOnlyPath } from './isGuestOnlyPath';

const GUEST_PATHS = ['/login', '/signup'] as const;

describe('isGuestOnlyPath', () => {
  it.each(['/', '/login', '/login/', '/login/x', '/signup'])('is true for %s', (pathname) => {
    expect(isGuestOnlyPath(pathname, GUEST_PATHS)).toBe(true);
  });

  it.each(['/loginx', '/privacy', '/dashboard', ''])('is false for "%s"', (pathname) => {
    expect(isGuestOnlyPath(pathname, GUEST_PATHS)).toBe(false);
  });

  it('is only true for the homepage when there are no guest paths', () => {
    expect(isGuestOnlyPath('/', [])).toBe(true);
    expect(isGuestOnlyPath('/login', [])).toBe(false);
  });
});
