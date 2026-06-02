import { initials } from './initials';

describe('initials', () => {
  it('returns the first character of each name uppercased for a two-word name', () => {
    expect(initials('John', 'Doe')).toBe('JD');
  });

  it('returns a single char for a first name only (empty last name)', () => {
    expect(initials('Alice', '')).toBe('A');
  });

  it('returns a single char for a last name only (empty first name)', () => {
    expect(initials('', 'Smith')).toBe('S');
  });

  it('returns "?" when both names are empty strings', () => {
    expect(initials('', '')).toBe('?');
  });

  it('returns "?" when both names are whitespace-only', () => {
    expect(initials('   ', '  ')).toBe('?');
  });

  it('uppercases lowercase input', () => {
    expect(initials('anna', 'jones')).toBe('AJ');
  });

  it('preserves non-Latin characters', () => {
    expect(initials('שרה', 'לוי')).toBe('של');
  });

  it('handles whitespace around names by trimming', () => {
    expect(initials('  Bob  ', '  Hope  ')).toBe('BH');
  });
});
