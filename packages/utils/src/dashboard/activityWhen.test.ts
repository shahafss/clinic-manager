import { activityWhen } from './activityWhen';

/** Local-time instants, so the tests do not depend on the machine's time zone. */
const local = (day: number, hour: number, minute = 0): string =>
  new Date(2026, 5, day, hour, minute).toISOString();

describe('activityWhen', () => {
  const now = new Date(2026, 5, 15, 13, 0);

  it('shows the time for an event earlier or later on the same local day', () => {
    expect(activityWhen(local(15, 9, 30), now)).toBe('time');
    expect(activityWhen(local(15, 18, 0), now)).toBe('time');
  });

  it('shows the time at both edges of the day', () => {
    expect(activityWhen(local(15, 0, 0), now)).toBe('time');
    expect(activityWhen(local(15, 23, 59), now)).toBe('time');
  });

  it('shows the date for the previous day, even a minute before midnight', () => {
    expect(activityWhen(local(14, 23, 59), now)).toBe('date');
  });

  it('shows the date for the next day, even at its first minute', () => {
    expect(activityWhen(local(16, 0, 0), now)).toBe('date');
  });

  it('follows now across midnight', () => {
    const event = local(15, 23, 50);
    expect(activityWhen(event, new Date(2026, 5, 15, 23, 59))).toBe('time');
    expect(activityWhen(event, new Date(2026, 5, 16, 0, 1))).toBe('date');
  });

  it('shows the date for the same day number in another month or year', () => {
    expect(activityWhen(new Date(2026, 4, 15, 13, 0).toISOString(), now)).toBe('date');
    expect(activityWhen(new Date(2025, 5, 15, 13, 0).toISOString(), now)).toBe('date');
  });
});
