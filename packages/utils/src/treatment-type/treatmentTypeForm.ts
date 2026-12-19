import { parsePriceToCents } from './format';

export type TreatmentTypeFormValues = {
  readonly name: string;
  readonly duration: string;
  readonly price: string;
};

export type TreatmentTypeFormErrors = {
  readonly name?: 'required';
  readonly duration?: 'invalid';
  readonly price?: 'invalid';
};

export type TreatmentTypePayload = {
  readonly name: string;
  readonly defaultDurationMin: number;
  readonly colorHex: string;
  readonly defaultPriceCents: number | null;
};

/** Duration field clean-up: digits only. */
export function sanitizeDurationInput(raw: string): string {
  return raw.replace(/[^0-9]/g, '');
}

/** Price field clean-up: digits and '.' only. */
export function sanitizePriceInput(raw: string): string {
  return raw.replace(/[^0-9.]/g, '');
}

/**
 * The price field's starting text: '' for no price, otherwise the shekel amount without
 * rounding (28000 → '280', 28050 → '280.5'), so an untouched save keeps the stored price.
 */
export function priceInputFromCents(cents: number | null): string {
  if (cents === null) return '';
  const shekels = Math.trunc(cents / 100);
  const agorot = cents % 100;
  if (agorot === 0) return String(shekels);
  return `${shekels}.${String(agorot).padStart(2, '0').replace(/0$/, '')}`;
}

/** Name trimmed non-empty; duration an integer > 0; price empty or a number ≥ 0. */
export function validateTreatmentTypeForm(
  values: TreatmentTypeFormValues,
): TreatmentTypeFormErrors {
  const durationNumber = Number(values.duration);
  const priceNumber = Number(values.price);
  const nameOk = values.name.trim() !== '';
  const durationOk = Number.isInteger(durationNumber) && durationNumber > 0;
  const priceOk = values.price.trim() === '' || (Number.isFinite(priceNumber) && priceNumber >= 0);
  return {
    ...(nameOk ? {} : { name: 'required' as const }),
    ...(durationOk ? {} : { duration: 'invalid' as const }),
    ...(priceOk ? {} : { price: 'invalid' as const }),
  };
}

/** The request body for create and update; the colour passes through unchanged. */
export function treatmentTypePayload(
  values: TreatmentTypeFormValues,
  colorHex: string,
): TreatmentTypePayload {
  return {
    name: values.name.trim(),
    defaultDurationMin: Number(values.duration),
    colorHex,
    defaultPriceCents: parsePriceToCents(values.price),
  };
}
