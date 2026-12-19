import type { CalendarItem } from '../calendar';

export type TreatmentPreviewInput = {
  readonly name: string;
  readonly duration: string;
  readonly colorHex: string;
  readonly patientLabel: string;
  readonly treatmentPlaceholder: string;
  readonly day: Date;
};

const START_HOUR = 12;
const START_MINUTE = 15;
const MS_PER_MINUTE = 60_000;

function previewDuration(raw: string, start: Date): number {
  const value = Number(raw);
  if (!Number.isInteger(value) || value < 0) return 0;
  const endTime = start.getTime() + value * MS_PER_MINUTE;
  // A duration whose end is not a valid date (a very long number) previews as 0.
  return Number.isNaN(new Date(endTime).getTime()) ? 0 : value;
}

/**
 * The calendar block shown in the add / edit dialog: starts at 12:15 local on `day`, lasts
 * the typed duration (0 when empty or invalid), named by the typed name or the placeholder.
 */
export function treatmentPreviewItem(input: TreatmentPreviewInput): CalendarItem {
  const start = new Date(
    input.day.getFullYear(),
    input.day.getMonth(),
    input.day.getDate(),
    START_HOUR,
    START_MINUTE,
  );
  const durationMin = previewDuration(input.duration, start);
  const end = new Date(start.getTime() + durationMin * MS_PER_MINUTE);
  const name = input.name.trim();
  return {
    id: 'preview',
    start: start.toISOString(),
    end: end.toISOString(),
    durationMin,
    patientName: input.patientLabel,
    treatmentName: name === '' ? input.treatmentPlaceholder : name,
    colorHex: input.colorHex,
    status: 'CONFIRMED',
    isCancelled: false,
  };
}
