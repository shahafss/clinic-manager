import { followUpCutoffDate } from './followUpWindow';

const MS_PER_WEEK = 7 * 24 * 60 * 60 * 1000;

describe('followUpCutoffDate', () => {
  const now = new Date('2026-06-14T12:00:00Z');

  it('4-week default: cutoff is exactly 4 weeks before now', () => {
    const cutoff = followUpCutoffDate(4, now);
    expect(cutoff.getTime()).toBe(now.getTime() - 4 * MS_PER_WEEK);
  });

  it('1-week boundary: cutoff is exactly 1 week before now', () => {
    const cutoff = followUpCutoffDate(1, now);
    expect(cutoff.getTime()).toBe(now.getTime() - MS_PER_WEEK);
  });

  it('26-week boundary: cutoff is exactly 26 weeks before now', () => {
    const cutoff = followUpCutoffDate(26, now);
    expect(cutoff.getTime()).toBe(now.getTime() - 26 * MS_PER_WEEK);
  });

  it('result is always strictly before now', () => {
    for (const weeks of [1, 4, 10, 26]) {
      expect(followUpCutoffDate(weeks, now).getTime()).toBeLessThan(now.getTime());
    }
  });

  it('returns a Date instance', () => {
    expect(followUpCutoffDate(4, now)).toBeInstanceOf(Date);
  });

  it('cutoff for weeks=0 equals now (no lookback — boundary condition; service validates weeks >= 1)', () => {
    const cutoff = followUpCutoffDate(0, now);
    expect(cutoff.getTime()).toBe(now.getTime());
  });
});
