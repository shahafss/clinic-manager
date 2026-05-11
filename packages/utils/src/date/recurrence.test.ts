import { expandRRule, nextOccurrence } from './recurrence';

describe('expandRRule', () => {
  it('returns weekly occurrences between two boundaries', () => {
    const rule = 'DTSTART:20260105T090000Z\nRRULE:FREQ=WEEKLY;BYDAY=MO;COUNT=4';
    const occurrences = expandRRule(rule, {
      from: new Date('2026-01-01T00:00:00Z'),
      to: new Date('2026-02-01T00:00:00Z'),
    });
    expect(occurrences).toHaveLength(4);
    expect(occurrences[0]?.toISOString()).toBe('2026-01-05T09:00:00.000Z');
  });

  it('returns no occurrences when window is empty', () => {
    const rule = 'DTSTART:20260105T090000Z\nRRULE:FREQ=WEEKLY;BYDAY=MO;COUNT=4';
    const occurrences = expandRRule(rule, {
      from: new Date('2027-01-01T00:00:00Z'),
      to: new Date('2027-02-01T00:00:00Z'),
    });
    expect(occurrences).toEqual([]);
  });
});

describe('nextOccurrence', () => {
  it('returns the next occurrence after a given instant', () => {
    const rule = 'DTSTART:20260105T090000Z\nRRULE:FREQ=WEEKLY;BYDAY=MO;COUNT=4';
    expect(nextOccurrence(rule, new Date('2026-01-06T00:00:00Z'))?.toISOString()).toBe(
      '2026-01-12T09:00:00.000Z',
    );
  });

  it('returns null when there is none', () => {
    const rule = 'DTSTART:20260105T090000Z\nRRULE:FREQ=WEEKLY;BYDAY=MO;COUNT=4';
    expect(nextOccurrence(rule, new Date('2027-01-01T00:00:00Z'))).toBeNull();
  });
});
