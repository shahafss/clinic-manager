import { validateSoap } from './validateSoap';

describe('validateSoap', () => {
  it('accepts a fully populated note and trims sections', () => {
    const result = validateSoap({
      subjective: '  patient reports lower-back pain  ',
      objective: 'forward flexion limited',
      assessment: 'lumbar strain',
      plan: 'follow-up in 1 week',
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.subjective).toBe('patient reports lower-back pain');
    }
  });

  it('rejects an empty section', () => {
    const result = validateSoap({
      subjective: '',
      objective: 'a',
      assessment: 'b',
      plan: 'c',
    });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors).toContainEqual({ field: 'subjective', reason: 'EMPTY' });
    }
  });

  it('rejects all four empty sections distinctly', () => {
    const result = validateSoap({ subjective: '', objective: '', assessment: '', plan: '' });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors).toHaveLength(4);
    }
  });

  it('rejects a section over the length cap', () => {
    const result = validateSoap({
      subjective: 'x'.repeat(10_001),
      objective: 'a',
      assessment: 'b',
      plan: 'c',
    });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors).toContainEqual({ field: 'subjective', reason: 'TOO_LONG' });
    }
  });
});
