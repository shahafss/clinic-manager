import { countActiveVisits, durationMinutes } from './dayGlance';

const item = (isCancelled: boolean): { readonly isCancelled: boolean } => ({ isCancelled });

describe('countActiveVisits', () => {
  it('returns 0 for an empty list', () => {
    expect(countActiveVisits([])).toBe(0);
  });

  it('returns 0 when every item is cancelled', () => {
    expect(countActiveVisits([item(true), item(true), item(true)])).toBe(0);
  });

  it('counts every item when none is cancelled', () => {
    expect(countActiveVisits([item(false), item(false)])).toBe(2);
  });

  it('excludes cancelled items from a mixed list', () => {
    expect(countActiveVisits([item(false), item(true), item(false), item(true)])).toBe(2);
  });
});

describe('durationMinutes', () => {
  it('computes whole minutes between ISO strings', () => {
    expect(durationMinutes('2026-06-11T09:00:00', '2026-06-11T09:45:00')).toBe(45);
  });

  it('computes minutes between Date objects', () => {
    expect(durationMinutes(new Date('2026-06-11T14:30:00'), new Date('2026-06-11T15:30:00'))).toBe(
      60,
    );
  });

  it('returns 0 when an endpoint is missing', () => {
    expect(durationMinutes('2026-06-11T09:00:00', null)).toBe(0);
    expect(durationMinutes(null, '2026-06-11T09:00:00')).toBe(0);
  });
});
