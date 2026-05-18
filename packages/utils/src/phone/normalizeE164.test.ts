import { normalizeE164 } from './normalizeE164';

describe('normalizeE164', () => {
  it('normalizes a local IL number with default country', () => {
    const result = normalizeE164('054-123-4567');
    expect(result).toEqual({ ok: true, e164: '+972541234567' });
  });

  it('normalizes a fully international IL number', () => {
    const result = normalizeE164('+972 54 1234567');
    expect(result).toEqual({ ok: true, e164: '+972541234567' });
  });

  it('rejects empty input', () => {
    expect(normalizeE164('')).toEqual({ ok: false, reason: 'EMPTY' });
    expect(normalizeE164(null)).toEqual({ ok: false, reason: 'EMPTY' });
    expect(normalizeE164(undefined)).toEqual({ ok: false, reason: 'EMPTY' });
    expect(normalizeE164('   ')).toEqual({ ok: false, reason: 'EMPTY' });
  });

  it('rejects malformed input', () => {
    expect(normalizeE164('not a phone')).toEqual({ ok: false, reason: 'INVALID' });
  });

  it('rejects a digit string that is too short to be a valid number', () => {
    // Parses far enough to produce a PhoneNumber, but fails isValid().
    expect(normalizeE164('054-12')).toEqual({ ok: false, reason: 'INVALID' });
  });

  it('normalizes a number entered with spaces and punctuation', () => {
    expect(normalizeE164(' (054) 123 4567 ')).toEqual({ ok: true, e164: '+972541234567' });
  });

  it('respects a non-default country code', () => {
    const result = normalizeE164('(415) 555-2671', 'US');
    expect(result).toEqual({ ok: true, e164: '+14155552671' });
  });
});
