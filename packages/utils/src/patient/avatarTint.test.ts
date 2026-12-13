import { patientAvatarTint } from './avatarTint';

describe('patientAvatarTint', () => {
  it('maps the empty id to 1', () => {
    expect(patientAvatarTint('')).toBe(1);
  });

  it('is stable for the same id', () => {
    const id = 'clpk3x9a20000abcd1234wxyz';
    expect(patientAvatarTint(id)).toBe(patientAvatarTint(id));
  });

  it('follows (sum of UTF-16 code units mod 7) + 1', () => {
    expect(patientAvatarTint('a')).toBe((97 % 7) + 1);
    expect(patientAvatarTint('ab')).toBe(((97 + 98) % 7) + 1);
  });

  it('always returns an integer from 1 to 7', () => {
    const ids = Array.from({ length: 500 }, (_, i) => `patient-${i}-${'x'.repeat(i % 13)}`);
    for (const id of ids) {
      const tint = patientAvatarTint(id);
      expect(Number.isInteger(tint)).toBe(true);
      expect(tint).toBeGreaterThanOrEqual(1);
      expect(tint).toBeLessThanOrEqual(7);
    }
  });

  it('reaches every tint across many ids', () => {
    const seen = new Set(Array.from({ length: 200 }, (_, i) => patientAvatarTint(`id-${i}`)));
    expect([...seen].sort()).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });

  it('handles non-ASCII ids', () => {
    const tint = patientAvatarTint('מטופל-שלום');
    expect(tint).toBeGreaterThanOrEqual(1);
    expect(tint).toBeLessThanOrEqual(7);
  });
});
