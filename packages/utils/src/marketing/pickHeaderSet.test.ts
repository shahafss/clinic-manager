import { pickHeaderSet, type HeaderSet } from './pickHeaderSet';

type Row = readonly [
  isGuestOnly: boolean,
  isAppRoute: boolean,
  isPending: boolean,
  hasUser: boolean,
  result: HeaderSet,
];

// Every combination of the four inputs with its intended outcome, written out.
const TABLE: readonly Row[] = [
  [true, true, true, true, 'guest'],
  [true, true, true, false, 'guest'],
  [true, true, false, true, 'guest'],
  [true, true, false, false, 'guest'],
  [true, false, true, true, 'guest'],
  [true, false, true, false, 'guest'],
  [true, false, false, true, 'guest'],
  [true, false, false, false, 'guest'],
  [false, true, true, true, 'app'],
  [false, true, true, false, 'shared'],
  [false, true, false, true, 'app'],
  [false, true, false, false, 'shared'],
  [false, false, true, true, 'app'],
  [false, false, true, false, 'shared'],
  [false, false, false, true, 'app'],
  [false, false, false, false, 'guest'],
];

describe('pickHeaderSet', () => {
  it.each(TABLE)(
    'isGuestOnly=%s isAppRoute=%s isPending=%s hasUser=%s -> %s',
    (isGuestOnly, isAppRoute, isPending, hasUser, result) => {
      expect(pickHeaderSet({ isGuestOnly, isAppRoute, isPending, hasUser })).toBe(result);
    },
  );

  it('shows the guest set on a guest-only page even with a user', () => {
    expect(
      pickHeaderSet({ isGuestOnly: true, isAppRoute: false, isPending: false, hasUser: true }),
    ).toBe('guest');
  });

  it('shows the shared items while the session is pending on a legal page', () => {
    expect(
      pickHeaderSet({ isGuestOnly: false, isAppRoute: false, isPending: true, hasUser: false }),
    ).toBe('shared');
  });

  it('shows the shared items for no user on an app route', () => {
    expect(
      pickHeaderSet({ isGuestOnly: false, isAppRoute: true, isPending: false, hasUser: false }),
    ).toBe('shared');
  });

  it('shows the guest set for a settled guest on a legal page', () => {
    expect(
      pickHeaderSet({ isGuestOnly: false, isAppRoute: false, isPending: false, hasUser: false }),
    ).toBe('guest');
  });
});
