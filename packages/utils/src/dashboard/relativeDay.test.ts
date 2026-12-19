import { relativeDayKind } from './relativeDay';

/** Local-time instants, so the tests do not depend on the machine's time zone. */
const local = (day: number, hour: number, minute = 0, month = 5): string =>
  new Date(2026, month, day, hour, minute).toISOString();

describe('relativeDayKind', () => {
  const now = new Date(2026, 5, 15, 13, 0);

  it('same local day is today, early and late', () => {
    expect(relativeDayKind(local(15, 0, 0), now)).toBe('today');
    expect(relativeDayKind(local(15, 14, 0), now)).toBe('today');
    expect(relativeDayKind(local(15, 23, 59), now)).toBe('today');
  });

  it('the next local day is tomorrow, from its first to its last minute', () => {
    expect(relativeDayKind(local(16, 0, 0), now)).toBe('tomorrow');
    expect(relativeDayKind(local(16, 23, 59), now)).toBe('tomorrow');
  });

  it('later days are other', () => {
    expect(relativeDayKind(local(17, 0, 0), now)).toBe('other');
    expect(relativeDayKind(local(30, 12), now)).toBe('other');
  });

  it('yesterday is other', () => {
    expect(relativeDayKind(local(14, 23, 59), now)).toBe('other');
  });

  it('today and tomorrow are decided across midnight', () => {
    const justBeforeMidnight = new Date(2026, 5, 15, 23, 59);
    const justAfterMidnight = new Date(2026, 5, 16, 0, 1);
    expect(relativeDayKind(local(16, 0, 5), justBeforeMidnight)).toBe('tomorrow');
    expect(relativeDayKind(local(15, 23, 58), justAfterMidnight)).toBe('other');
    expect(relativeDayKind(local(16, 0, 5), justAfterMidnight)).toBe('today');
  });

  it('tomorrow works across a month end and a year end', () => {
    expect(relativeDayKind(local(1, 9, 0, 6), new Date(2026, 5, 30, 20, 0))).toBe('tomorrow');
    expect(
      relativeDayKind(new Date(2027, 0, 1, 9, 0).toISOString(), new Date(2026, 11, 31, 20, 0)),
    ).toBe('tomorrow');
  });
});
