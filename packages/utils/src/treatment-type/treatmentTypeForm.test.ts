import {
  priceInputFromCents,
  sanitizeDurationInput,
  sanitizePriceInput,
  treatmentTypePayload,
  validateTreatmentTypeForm,
  type TreatmentTypeFormValues,
} from './treatmentTypeForm';

function values(overrides: Partial<TreatmentTypeFormValues> = {}): TreatmentTypeFormValues {
  return { name: 'Massage', duration: '45', price: '', ...overrides };
}

describe('validateTreatmentTypeForm', () => {
  it('a valid form has no errors', () => {
    expect(validateTreatmentTypeForm(values({ price: '280' }))).toEqual({});
  });

  it('name: empty and spaces-only are required', () => {
    expect(validateTreatmentTypeForm(values({ name: '' }))).toEqual({ name: 'required' });
    expect(validateTreatmentTypeForm(values({ name: '   ' }))).toEqual({ name: 'required' });
  });

  it('name: one character is enough', () => {
    expect(validateTreatmentTypeForm(values({ name: 'a' }))).toEqual({});
  });

  it('duration: empty, 0, 1.5 and text are invalid', () => {
    expect(validateTreatmentTypeForm(values({ duration: '' }))).toEqual({ duration: 'invalid' });
    expect(validateTreatmentTypeForm(values({ duration: '0' }))).toEqual({ duration: 'invalid' });
    expect(validateTreatmentTypeForm(values({ duration: '1.5' }))).toEqual({ duration: 'invalid' });
    expect(validateTreatmentTypeForm(values({ duration: 'abc' }))).toEqual({ duration: 'invalid' });
  });

  it('duration: 1 is the smallest valid value', () => {
    expect(validateTreatmentTypeForm(values({ duration: '1' }))).toEqual({});
  });

  it('price: empty and "0" are valid', () => {
    expect(validateTreatmentTypeForm(values({ price: '' }))).toEqual({});
    expect(validateTreatmentTypeForm(values({ price: '0' }))).toEqual({});
  });

  it('price: negative and text are invalid', () => {
    expect(validateTreatmentTypeForm(values({ price: '-1' }))).toEqual({ price: 'invalid' });
    expect(validateTreatmentTypeForm(values({ price: 'abc' }))).toEqual({ price: 'invalid' });
  });

  it('price: decimals are valid', () => {
    expect(validateTreatmentTypeForm(values({ price: '280.5' }))).toEqual({});
  });

  it('reports every failing field at once', () => {
    expect(validateTreatmentTypeForm({ name: ' ', duration: '0', price: '-1' })).toEqual({
      name: 'required',
      duration: 'invalid',
      price: 'invalid',
    });
  });
});

describe('sanitizeDurationInput', () => {
  it('keeps digits only', () => {
    expect(sanitizeDurationInput('4a5.0 min')).toBe('450');
    expect(sanitizeDurationInput('-3')).toBe('3');
    expect(sanitizeDurationInput('')).toBe('');
  });
});

describe('sanitizePriceInput', () => {
  it('keeps digits and dots only', () => {
    expect(sanitizePriceInput('₪1,000.50')).toBe('1000.50');
    expect(sanitizePriceInput('-5')).toBe('5');
    expect(sanitizePriceInput('abc')).toBe('');
  });
});

describe('priceInputFromCents', () => {
  it('null is empty', () => {
    expect(priceInputFromCents(null)).toBe('');
  });

  it('whole shekels have no decimals', () => {
    expect(priceInputFromCents(0)).toBe('0');
    expect(priceInputFromCents(28000)).toBe('280');
  });

  it('agorot are kept without rounding', () => {
    expect(priceInputFromCents(28050)).toBe('280.5');
    expect(priceInputFromCents(28005)).toBe('280.05');
    expect(priceInputFromCents(28099)).toBe('280.99');
    expect(priceInputFromCents(50)).toBe('0.5');
  });
});

describe('treatmentTypePayload', () => {
  it('builds the body for an add with a price', () => {
    expect(
      treatmentTypePayload({ name: 'Massage', duration: '45', price: '280.5' }, '#0c5a4b'),
    ).toEqual({
      name: 'Massage',
      defaultDurationMin: 45,
      colorHex: '#0c5a4b',
      defaultPriceCents: 28050,
    });
  });

  it('trims the name and sends a null price for an empty field', () => {
    expect(
      treatmentTypePayload({ name: '  Massage  ', duration: '30', price: '' }, '#1b4b86'),
    ).toEqual({
      name: 'Massage',
      defaultDurationMin: 30,
      colorHex: '#1b4b86',
      defaultPriceCents: null,
    });
  });

  it('an untouched edit keeps the stored price and an old colour unchanged', () => {
    const oldColor = '#A8C0FF';
    const payload = treatmentTypePayload(
      { name: 'Old', duration: '60', price: priceInputFromCents(28050) },
      oldColor,
    );
    expect(payload.colorHex).toBe(oldColor);
    expect(payload.defaultPriceCents).toBe(28050);
  });
});
