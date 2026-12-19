import { formatPriceCents, parsePriceToCents } from './format';
import { priceInputFromCents } from './treatmentTypeForm';

describe('formatPriceCents', () => {
  it('shows a dash for null and undefined', () => {
    expect(formatPriceCents(null)).toBe('—');
    expect(formatPriceCents(undefined)).toBe('—');
  });

  it('formats zero', () => {
    expect(formatPriceCents(0)).toBe('₪0');
  });

  it('formats whole shekels without agorot', () => {
    expect(formatPriceCents(32000)).toBe('₪320');
  });

  it('groups thousands and shows agorot when there are any', () => {
    expect(formatPriceCents(1234567)).toBe('₪12,345.67');
  });

  it('shows agorot without rounding (FR-024a)', () => {
    expect(formatPriceCents(28050)).toBe('₪280.50');
    expect(formatPriceCents(28005)).toBe('₪280.05');
  });
});

describe('parsePriceToCents', () => {
  it('blank input is null', () => {
    expect(parsePriceToCents('')).toBeNull();
    expect(parsePriceToCents('   ')).toBeNull();
  });

  it('"0" is 0 cents', () => {
    expect(parsePriceToCents('0')).toBe(0);
  });

  it('whole shekels', () => {
    expect(parsePriceToCents('280')).toBe(28000);
  });

  it('decimal shekels', () => {
    expect(parsePriceToCents('280.5')).toBe(28050);
    expect(parsePriceToCents('280.05')).toBe(28005);
  });

  it('records the helper\'s own behaviour for "1,000": it reads 1 (the field removes the comma first)', () => {
    expect(parsePriceToCents('1,000')).toBe(100);
  });

  it('negative and non-numeric input is null', () => {
    expect(parsePriceToCents('-1')).toBeNull();
    expect(parsePriceToCents('-0.5')).toBeNull();
    expect(parsePriceToCents('abc')).toBeNull();
  });

  it('round-trips with priceInputFromCents', () => {
    for (const cents of [0, 5, 50, 28000, 28005, 28010, 28050, 1234567]) {
      expect(parsePriceToCents(priceInputFromCents(cents))).toBe(cents);
    }
  });
});
