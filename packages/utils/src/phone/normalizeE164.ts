import { parsePhoneNumberFromString, type CountryCode } from 'libphonenumber-js';

export interface NormalizePhoneResult {
  ok: true;
  e164: string;
}

export interface NormalizePhoneError {
  ok: false;
  reason: 'EMPTY' | 'INVALID' | 'UNSUPPORTED_COUNTRY';
}

/**
 * Normalize a free-form phone string to E.164.
 * `defaultCountry` is used when the input has no leading `+`.
 * Returns a discriminated union — callers must handle the error case.
 */
export function normalizeE164(
  raw: string | null | undefined,
  defaultCountry: CountryCode = 'IL',
): NormalizePhoneResult | NormalizePhoneError {
  const trimmed = raw?.trim();
  if (!trimmed) return { ok: false, reason: 'EMPTY' };

  const parsed = parsePhoneNumberFromString(trimmed, defaultCountry);
  if (!parsed || !parsed.isValid()) return { ok: false, reason: 'INVALID' };

  return { ok: true, e164: parsed.number };
}
