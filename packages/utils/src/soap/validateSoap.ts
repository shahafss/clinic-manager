export interface SoapInput {
  subjective: string;
  objective: string;
  assessment: string;
  plan: string;
}

export interface SoapValidationError {
  field: keyof SoapInput;
  reason: 'EMPTY' | 'TOO_LONG';
}

const MAX_SECTION_LENGTH = 10_000;

export function validateSoap(
  raw: SoapInput,
): { ok: true; value: SoapInput } | { ok: false; errors: SoapValidationError[] } {
  const errors: SoapValidationError[] = [];
  const value: SoapInput = {
    subjective: raw.subjective?.trim() ?? '',
    objective: raw.objective?.trim() ?? '',
    assessment: raw.assessment?.trim() ?? '',
    plan: raw.plan?.trim() ?? '',
  };
  for (const field of ['subjective', 'objective', 'assessment', 'plan'] as const) {
    const section = value[field];
    if (!section) errors.push({ field, reason: 'EMPTY' });
    else if (section.length > MAX_SECTION_LENGTH) errors.push({ field, reason: 'TOO_LONG' });
  }
  if (errors.length) return { ok: false, errors };
  return { ok: true, value };
}
