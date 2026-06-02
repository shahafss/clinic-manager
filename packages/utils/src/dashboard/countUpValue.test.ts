import { easeOutCubic, countUpAt } from './countUpValue';

describe('easeOutCubic', () => {
  it('returns 0 at t=0', () => {
    expect(easeOutCubic(0)).toBe(0);
  });

  it('returns 1 at t=1', () => {
    expect(easeOutCubic(1)).toBe(1);
  });

  it('returns a value between 0 and 1 at midpoint (t=0.5)', () => {
    const v = easeOutCubic(0.5);
    expect(v).toBeGreaterThan(0);
    expect(v).toBeLessThan(1);
  });

  it('is monotonically increasing', () => {
    const steps = [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.0];
    const values = steps.map(easeOutCubic);
    for (let i = 1; i < values.length; i++) {
      expect(values[i]).toBeGreaterThanOrEqual(values[i - 1]!);
    }
  });
});

describe('countUpAt', () => {
  it('returns 0 when elapsed is 0', () => {
    expect(countUpAt(100, 0, 1000)).toBe(0);
  });

  it('clamps to target when elapsed equals duration', () => {
    expect(countUpAt(250, 1000, 1000)).toBe(250);
  });

  it('clamps to target when elapsed exceeds duration', () => {
    expect(countUpAt(250, 1500, 1000)).toBe(250);
  });

  it('returns a value strictly between 0 and target at mid-duration', () => {
    const v = countUpAt(100, 500, 1000);
    expect(v).toBeGreaterThan(0);
    expect(v).toBeLessThan(100);
  });

  it('returns target for a zero duration', () => {
    // elapsed (0) >= duration (0) → clamp to target
    expect(countUpAt(42, 0, 0)).toBe(42);
  });
});
