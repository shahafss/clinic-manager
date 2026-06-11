import { countActiveVisits, durationMinutes } from './dayGlance';

import type { CalendarEventLike } from './groupEventsByDay';

const ev = (status: string): CalendarEventLike => ({ extendedProps: { status } });

describe('countActiveVisits', () => {
  it('counts all non-cancelled events', () => {
    const events = [ev('SCHEDULED'), ev('CONFIRMED'), ev('COMPLETED'), ev('NO_SHOW')];
    expect(countActiveVisits(events)).toBe(4);
  });

  it('excludes CANCELLED events from the total', () => {
    const events = [ev('SCHEDULED'), ev('CANCELLED'), ev('CONFIRMED')];
    expect(countActiveVisits(events)).toBe(2);
  });

  it('returns 0 for an empty list', () => {
    expect(countActiveVisits([])).toBe(0);
  });

  it('treats events without extendedProps as active', () => {
    expect(countActiveVisits([{ start: '2026-06-11T09:00:00' }])).toBe(1);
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
