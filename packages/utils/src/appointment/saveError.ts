export type AppointmentSaveError =
  | { readonly kind: 'overlap' }
  | { readonly kind: 'seriesOverlap'; readonly clashAt: string }
  | { readonly kind: 'other' };

const SERIES_OVERLAP = /^Recurring series overlaps an existing appointment on (.+)$/;
const SINGLE_OVERLAP = 'overlaps an existing appointment';

/** Classifies a failed appointment save from its HTTP status and server message. */
export function classifyAppointmentSaveError(input: {
  readonly status: number | null;
  readonly message: string | null;
}): AppointmentSaveError {
  if (input.status !== 409 || input.message === null) return { kind: 'other' };
  const series = SERIES_OVERLAP.exec(input.message);
  if (series?.[1] !== undefined) return { kind: 'seriesOverlap', clashAt: series[1] };
  if (input.message.includes(SINGLE_OVERLAP)) return { kind: 'overlap' };
  return { kind: 'other' };
}
