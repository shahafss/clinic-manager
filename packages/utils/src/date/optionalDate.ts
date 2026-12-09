/** Turns an empty optional date field into `undefined`; every other value is unchanged. */
export function normalizeOptionalDate(value: string | undefined): string | undefined {
  return value === '' ? undefined : value;
}
