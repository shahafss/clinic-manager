import { groupEventsByDay, type CalendarEventLike } from './groupEventsByDay';

const mkEvent = (startIso: string): CalendarEventLike => ({ start: startIso });

describe('groupEventsByDay', () => {
  const MON = new Date('2026-06-08T00:00:00'); // Monday
  const MON_NEXT = new Date('2026-06-15T00:00:00'); // exclusive end (7-day range)

  it('groups events into the correct day buckets', () => {
    const events = [
      mkEvent('2026-06-08T09:00:00'),
      mkEvent('2026-06-10T11:00:00'),
      mkEvent('2026-06-10T14:00:00'),
    ];
    const groups = groupEventsByDay(events, MON, MON_NEXT);
    expect(groups).toHaveLength(7);
    expect(groups[0]!.events).toHaveLength(1); // Mon
    expect(groups[1]!.events).toHaveLength(0); // Tue (empty)
    expect(groups[2]!.events).toHaveLength(2); // Wed
  });

  it('includes empty days with zero events', () => {
    const groups = groupEventsByDay([], MON, MON_NEXT);
    expect(groups).toHaveLength(7);
    groups.forEach((g) => expect(g.events).toHaveLength(0));
  });

  it('sorts events chronologically within a day', () => {
    const events = [mkEvent('2026-06-08T14:00:00'), mkEvent('2026-06-08T09:00:00')];
    const groups = groupEventsByDay(events, MON, MON_NEXT);
    const monEvents = groups[0]!.events;
    expect(monEvents[0]!.start).toBe('2026-06-08T09:00:00');
    expect(monEvents[1]!.start).toBe('2026-06-08T14:00:00');
  });

  it('handles a single-day range', () => {
    const events = [mkEvent('2026-06-08T10:00:00')];
    const groups = groupEventsByDay(events, MON, new Date('2026-06-09T00:00:00'));
    expect(groups).toHaveLength(1);
    expect(groups[0]!.events).toHaveLength(1);
  });

  it('excludes events outside the range', () => {
    const events = [
      mkEvent('2026-06-07T23:59:00'), // before range
      mkEvent('2026-06-15T00:00:00'), // equals exclusive end
    ];
    const groups = groupEventsByDay(events, MON, MON_NEXT);
    const total = groups.reduce((sum, g) => sum + g.events.length, 0);
    expect(total).toBe(0);
  });

  it('handles events with Date objects as start', () => {
    const events: CalendarEventLike[] = [{ start: new Date('2026-06-08T10:00:00') }];
    const groups = groupEventsByDay(events, MON, MON_NEXT);
    expect(groups[0]!.events).toHaveLength(1);
  });

  it('returns days in chronological order', () => {
    const groups = groupEventsByDay([], MON, MON_NEXT);
    for (let i = 1; i < groups.length; i++) {
      expect(groups[i]!.day.getTime()).toBeGreaterThan(groups[i - 1]!.day.getTime());
    }
  });
});
