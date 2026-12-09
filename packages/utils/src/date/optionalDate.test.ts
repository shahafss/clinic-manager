import { normalizeOptionalDate } from './optionalDate';

describe('normalizeOptionalDate', () => {
  it('turns an empty string into undefined', () => {
    expect(normalizeOptionalDate('')).toBeUndefined();
  });

  it('leaves a date unchanged', () => {
    expect(normalizeOptionalDate('2026-06-11')).toBe('2026-06-11');
  });

  it('leaves undefined unchanged', () => {
    expect(normalizeOptionalDate(undefined)).toBeUndefined();
  });
});
