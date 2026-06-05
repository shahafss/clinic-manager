import { splitFullName } from './splitFullName';

describe('splitFullName', () => {
  it('splits a two-token name', () => {
    expect(splitFullName('Dana Levi')).toEqual({ firstName: 'Dana', lastName: 'Levi' });
  });

  it('splits a three-token name (lastName gets remainder)', () => {
    expect(splitFullName('John Michael Smith')).toEqual({
      firstName: 'John',
      lastName: 'Michael Smith',
    });
  });

  it('single token name sets lastName to empty string', () => {
    expect(splitFullName('Madonna')).toEqual({ firstName: 'Madonna', lastName: '' });
  });

  it('trims leading and trailing whitespace', () => {
    expect(splitFullName('  Dana Levi  ')).toEqual({ firstName: 'Dana', lastName: 'Levi' });
  });

  it('collapses multiple internal spaces', () => {
    expect(splitFullName('Dana   Levi')).toEqual({ firstName: 'Dana', lastName: 'Levi' });
  });

  it('handles empty string (treated as single empty token)', () => {
    expect(splitFullName('')).toEqual({ firstName: '', lastName: '' });
  });

  it('handles whitespace-only string', () => {
    expect(splitFullName('   ')).toEqual({ firstName: '', lastName: '' });
  });
});
