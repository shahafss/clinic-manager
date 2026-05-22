import { getEmailInitial, pickAvatarColorVariant, AVATAR_COLOR_VARIANTS } from './avatar';

describe('getEmailInitial', () => {
  it('returns the uppercased first character for a normal email', () => {
    expect(getEmailInitial('alice@example.com')).toBe('A');
  });

  it('is stable for an already-uppercase first character', () => {
    expect(getEmailInitial('Bob@example.com')).toBe('B');
  });

  it('returns "?" for an empty string', () => {
    expect(getEmailInitial('')).toBe('?');
  });

  it('returns "?" for a whitespace-only string', () => {
    expect(getEmailInitial('   ')).toBe('?');
  });

  it('preserves a non-ASCII first character', () => {
    expect(getEmailInitial('élise@example.com')).toBe('É');
  });

  it('strips leading whitespace before extracting the initial', () => {
    expect(getEmailInitial('  charlie@example.com')).toBe('C');
  });
});

describe('pickAvatarColorVariant', () => {
  it('always returns a member of AVATAR_COLOR_VARIANTS', () => {
    const samples = [
      'alice@example.com',
      'bob@example.com',
      'charlie@example.com',
      'diana@example.com',
      'eve@example.com',
      'frank@example.com',
    ];
    for (const email of samples) {
      expect(AVATAR_COLOR_VARIANTS).toContain(pickAvatarColorVariant(email));
    }
  });

  it('is deterministic — same email always yields the same variant', () => {
    const email = 'test@clinic.com';
    const first = pickAvatarColorVariant(email);
    for (let i = 0; i < 10; i++) {
      expect(pickAvatarColorVariant(email)).toBe(first);
    }
  });

  it('distributes a spread of emails across more than one variant', () => {
    const emails = [
      'a@x.com',
      'b@x.com',
      'c@x.com',
      'd@x.com',
      'e@x.com',
      'f@x.com',
      'g@x.com',
      'h@x.com',
    ];
    const variants = new Set(emails.map(pickAvatarColorVariant));
    expect(variants.size).toBeGreaterThan(1);
  });
});
