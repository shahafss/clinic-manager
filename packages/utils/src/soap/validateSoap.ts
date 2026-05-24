export interface SoapInput {
  subjective: string;
  objective: string;
  assessment: string;
  plan: string;
}

export interface SoapValidationError {
  field: keyof SoapInput;
  code: 'empty' | 'too_long';
}

export interface SoapValidationResult {
  ok: boolean;
  trimmed: SoapInput;
  errors: SoapValidationError[];
}

const DEFAULT_MAX_LEN = 10_000;

export function validateSoap(raw: SoapInput, maxLen?: number): SoapValidationResult {
  const limit = maxLen ?? DEFAULT_MAX_LEN;
  const errors: SoapValidationError[] = [];

  const trimmed: SoapInput = {
    subjective: raw.subjective?.trim() ?? '',
    objective: raw.objective?.trim() ?? '',
    assessment: raw.assessment?.trim() ?? '',
    plan: raw.plan?.trim() ?? '',
  };

  for (const field of ['subjective', 'objective', 'assessment', 'plan'] as const) {
    const value = trimmed[field];
    if (!value) {
      errors.push({ field, code: 'empty' });
    } else if (value.length > limit) {
      errors.push({ field, code: 'too_long' });
    }
  }

  return { ok: errors.length === 0, trimmed, errors };
}
