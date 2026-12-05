import {
  getDirForLocale,
  isSupportedLocale,
  resolveLocaleFromHeader,
  stripLocalePrefix,
} from './i18n';

describe('getDirForLocale', () => {
  it('returns rtl for he', () => {
    expect(getDirForLocale('he')).toBe('rtl');
  });

  it('returns ltr for en', () => {
    expect(getDirForLocale('en')).toBe('ltr');
  });
});

describe('isSupportedLocale', () => {
  it('returns true for he', () => {
    expect(isSupportedLocale('he')).toBe(true);
  });

  it('returns true for en', () => {
    expect(isSupportedLocale('en')).toBe(true);
  });

  it('returns false for fr', () => {
    expect(isSupportedLocale('fr')).toBe(false);
  });

  it('returns false for empty string', () => {
    expect(isSupportedLocale('')).toBe(false);
  });

  it('returns false for unknown ISO code', () => {
    expect(isSupportedLocale('ar')).toBe(false);
  });

  it('returns false for non-string number', () => {
    expect(isSupportedLocale(42)).toBe(false);
  });

  it('returns false for null', () => {
    expect(isSupportedLocale(null)).toBe(false);
  });

  it('returns false for undefined', () => {
    expect(isSupportedLocale(undefined)).toBe(false);
  });

  it('returns false for object', () => {
    expect(isSupportedLocale({})).toBe(false);
  });
});

describe('resolveLocaleFromHeader', () => {
  it('returns he when he is the first high-q entry', () => {
    expect(resolveLocaleFromHeader('he, en;q=0.9')).toBe('he');
  });

  it('returns en when only supported match is en', () => {
    expect(resolveLocaleFromHeader('fr-FR, en;q=0.9, he;q=0.5')).toBe('en');
  });

  it('returns default he for empty string', () => {
    expect(resolveLocaleFromHeader('')).toBe('he');
  });

  it('returns default he for null', () => {
    expect(resolveLocaleFromHeader(null)).toBe('he');
  });

  it('returns default he for undefined', () => {
    expect(resolveLocaleFromHeader(undefined)).toBe('he');
  });

  it('returns default he when no supported locale matches', () => {
    expect(resolveLocaleFromHeader('fr, de, es')).toBe('he');
  });

  it('picks highest-q match when multiple supported locales present', () => {
    expect(resolveLocaleFromHeader('en;q=0.5, he;q=0.9')).toBe('he');
  });

  it('handles a simple single-tag header without q value', () => {
    expect(resolveLocaleFromHeader('en')).toBe('en');
  });

  it('handles language subtags by stripping the region', () => {
    expect(resolveLocaleFromHeader('he-IL')).toBe('he');
  });
});

describe('stripLocalePrefix', () => {
  it('strips a non-default locale prefix', () => {
    expect(stripLocalePrefix('/en/patients/123')).toBe('/patients/123');
  });

  it('strips the default locale prefix too', () => {
    expect(stripLocalePrefix('/he/dashboard')).toBe('/dashboard');
  });

  it('turns a bare locale path into the root path', () => {
    expect(stripLocalePrefix('/en')).toBe('/');
    expect(stripLocalePrefix('/en/')).toBe('/');
  });

  it('leaves an unprefixed pathname unchanged', () => {
    expect(stripLocalePrefix('/patients')).toBe('/patients');
    expect(stripLocalePrefix('/')).toBe('/');
  });

  it('does not strip a segment that only starts with a locale code', () => {
    expect(stripLocalePrefix('/english/patients')).toBe('/english/patients');
  });

  it('only strips the first segment', () => {
    expect(stripLocalePrefix('/patients/en')).toBe('/patients/en');
  });

  it('leaves a pathname without a leading slash unchanged', () => {
    expect(stripLocalePrefix('en/patients')).toBe('en/patients');
    expect(stripLocalePrefix('')).toBe('');
  });

  it('uses the locales it is given', () => {
    expect(stripLocalePrefix('/fr/patients', ['fr'])).toBe('/patients');
    expect(stripLocalePrefix('/en/patients', ['fr'])).toBe('/en/patients');
  });
});
