import { validateSoap } from './validateSoap';

describe('validateSoap', () => {
  const full = {
    subjective: 'patient reports lower-back pain',
    objective: 'forward flexion limited to 60°',
    assessment: 'lumbar strain',
    plan: 'follow-up in 1 week',
  };

  describe('happy path', () => {
    it('returns ok=true and trimmed values for a fully populated note', () => {
      const result = validateSoap({
        subjective: '  patient reports lower-back pain  ',
        objective: 'forward flexion limited to 60°',
        assessment: 'lumbar strain',
        plan: '  follow-up in 1 week  ',
      });
      expect(result.ok).toBe(true);
      expect(result.errors).toHaveLength(0);
      expect(result.trimmed.subjective).toBe('patient reports lower-back pain');
      expect(result.trimmed.plan).toBe('follow-up in 1 week');
    });

    it('preserves inner whitespace when trimming', () => {
      const result = validateSoap({
        ...full,
        subjective: '  pain in   lower   back  ',
      });
      expect(result.ok).toBe(true);
      expect(result.trimmed.subjective).toBe('pain in   lower   back');
    });
  });

  describe('empty fields', () => {
    it('rejects a single empty field with code=empty', () => {
      const result = validateSoap({ ...full, subjective: '' });
      expect(result.ok).toBe(false);
      expect(result.errors).toContainEqual({ field: 'subjective', code: 'empty' });
      expect(result.errors).toHaveLength(1);
    });

    it('rejects all four empty sections with four distinct errors', () => {
      const result = validateSoap({ subjective: '', objective: '', assessment: '', plan: '' });
      expect(result.ok).toBe(false);
      expect(result.errors).toHaveLength(4);
      for (const field of ['subjective', 'objective', 'assessment', 'plan'] as const) {
        expect(result.errors).toContainEqual({ field, code: 'empty' });
      }
    });

    it('treats a whitespace-only field as empty', () => {
      const result = validateSoap({ ...full, objective: '   ' });
      expect(result.ok).toBe(false);
      expect(result.errors).toContainEqual({ field: 'objective', code: 'empty' });
    });

    it('treats a tab-only field as empty', () => {
      const result = validateSoap({ ...full, assessment: '\t\t' });
      expect(result.ok).toBe(false);
      expect(result.errors).toContainEqual({ field: 'assessment', code: 'empty' });
    });
  });

  describe('max length', () => {
    it('rejects a section that exceeds the default max length with code=too_long', () => {
      const result = validateSoap({ ...full, subjective: 'x'.repeat(10_001) });
      expect(result.ok).toBe(false);
      expect(result.errors).toContainEqual({ field: 'subjective', code: 'too_long' });
    });

    it('accepts a section exactly at the default max length', () => {
      const result = validateSoap({ ...full, subjective: 'x'.repeat(10_000) });
      expect(result.ok).toBe(true);
    });

    it('respects a custom maxLen parameter', () => {
      const result = validateSoap({ ...full, plan: 'x'.repeat(11) }, 10);
      expect(result.ok).toBe(false);
      expect(result.errors).toContainEqual({ field: 'plan', code: 'too_long' });
    });

    it('accepts content within the custom maxLen', () => {
      const short = { subjective: 'S', objective: 'O', assessment: 'A', plan: 'x'.repeat(10) };
      const result = validateSoap(short, 10);
      expect(result.ok).toBe(true);
    });
  });

  describe('mixed errors', () => {
    it('aggregates both empty and too_long errors across fields', () => {
      const result = validateSoap({
        subjective: '',
        objective: 'y'.repeat(10_001),
        assessment: '   ',
        plan: 'valid plan',
      });
      expect(result.ok).toBe(false);
      expect(result.errors).toHaveLength(3);
      expect(result.errors).toContainEqual({ field: 'subjective', code: 'empty' });
      expect(result.errors).toContainEqual({ field: 'objective', code: 'too_long' });
      expect(result.errors).toContainEqual({ field: 'assessment', code: 'empty' });
    });
  });

  describe('trimmed output is always present', () => {
    it('always returns a trimmed object even when invalid', () => {
      const result = validateSoap({
        subjective: '  hi  ',
        objective: '',
        assessment: '',
        plan: '',
      });
      expect(result.trimmed.subjective).toBe('hi');
      expect(result.trimmed.objective).toBe('');
    });
  });
});
