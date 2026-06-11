import { tintTreatmentColor, solidTreatmentColor, inkTreatmentColor } from './tintTreatmentColor';

describe('tintTreatmentColor', () => {
  it('produces a color-mix string for a valid hex', () => {
    expect(tintTreatmentColor('#4f86c6')).toBe('color-mix(in srgb, #4f86c6 15%, var(--surface))');
  });

  it('adds a leading # if missing', () => {
    expect(tintTreatmentColor('4f86c6')).toBe('color-mix(in srgb, #4f86c6 15%, var(--surface))');
  });

  it('handles short hex (#rgb)', () => {
    expect(tintTreatmentColor('#abc')).toBe('color-mix(in srgb, #abc 15%, var(--surface))');
  });

  it('returns transparent for empty string', () => {
    expect(tintTreatmentColor('')).toBe('transparent');
  });

  it('returns transparent for whitespace-only string', () => {
    expect(tintTreatmentColor('   ')).toBe('transparent');
  });

  it('accepts a custom mix percent (border tint)', () => {
    expect(tintTreatmentColor('#4f86c6', 38)).toBe(
      'color-mix(in srgb, #4f86c6 38%, var(--surface))',
    );
  });
});

describe('solidTreatmentColor', () => {
  it('passes through a valid hex unchanged', () => {
    expect(solidTreatmentColor('#4f86c6')).toBe('#4f86c6');
  });

  it('adds a leading # if missing', () => {
    expect(solidTreatmentColor('4f86c6')).toBe('#4f86c6');
  });

  it('returns transparent for empty string', () => {
    expect(solidTreatmentColor('')).toBe('transparent');
  });
});

describe('inkTreatmentColor', () => {
  it('darkens a hex toward the ink token (default 62%)', () => {
    expect(inkTreatmentColor('#4f86c6')).toBe('color-mix(in srgb, #4f86c6 62%, var(--ink))');
  });

  it('accepts a custom percent', () => {
    expect(inkTreatmentColor('#4f86c6', 50)).toBe('color-mix(in srgb, #4f86c6 50%, var(--ink))');
  });

  it('falls back to ink-2 token for empty input', () => {
    expect(inkTreatmentColor('')).toBe('var(--ink-2)');
  });
});
