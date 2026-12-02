import { hasLegalPage } from './hasLegalPage';

const AVAILABLE = { he: ['privacy', 'terms'], en: ['privacy'] } as const;

describe('hasLegalPage', () => {
  it('returns true when the page is published for the locale', () => {
    expect(hasLegalPage(AVAILABLE, 'he', 'terms')).toBe(true);
  });

  it('returns false when the page is missing for the locale', () => {
    expect(hasLegalPage(AVAILABLE, 'en', 'terms')).toBe(false);
  });

  it('returns false for an unknown locale', () => {
    expect(hasLegalPage(AVAILABLE, 'fr', 'privacy')).toBe(false);
  });

  it('does not treat inherited object keys as locales', () => {
    expect(hasLegalPage(AVAILABLE, 'toString', 'privacy')).toBe(false);
  });

  it('returns false for empty lists', () => {
    expect(hasLegalPage({ he: [] }, 'he', 'privacy')).toBe(false);
    expect(hasLegalPage({}, 'he', 'privacy')).toBe(false);
  });
});
