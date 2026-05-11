import { formatAmount, formatILS } from './format';

// Trim NBSP and other non-printables Intl emits between symbol and number,
// since their presence varies across ICU versions.
const stripWhitespace = (s: string) => s.replace(/\s/g, '');

describe('formatILS', () => {
  it('formats integer cents as Hebrew-locale ILS by default', () => {
    expect(stripWhitespace(formatILS(15000))).toContain('150.00');
    expect(formatILS(15000)).toMatch(/₪/);
  });

  it('handles zero', () => {
    expect(stripWhitespace(formatILS(0))).toContain('0.00');
  });

  it('honors the locale override', () => {
    expect(stripWhitespace(formatILS(15000, 'en-US'))).toContain('150.00');
  });
});

describe('formatAmount', () => {
  it('formats in the requested currency', () => {
    expect(stripWhitespace(formatAmount(9999, 'USD', 'en-US'))).toContain('99.99');
  });
});
