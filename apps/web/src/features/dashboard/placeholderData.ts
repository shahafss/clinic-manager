/**
 * Static, illustrative placeholder data for the "gap" dashboard tiles whose
 * live data is not yet served by M8. Rendered ONLY behind a visible
 * "Coming Soon" overlay (see `ComingSoonOverlay`) so the full Heartwood bento
 * layout can be reviewed without fabricating live clinical numbers.
 *
 * Mirrors the design handoff (`specs/003-dashboard-ui/design/clinic-data.jsx`).
 * When M8.1 ships, these tiles switch to their real data hooks and this module
 * is deleted.
 */

export interface PlaceholderDonutSegment {
  /** i18n key under `dashboard.treatmentMix.samples`. */
  labelKey: string;
  value: number;
  color: string;
}

export const PLACEHOLDER_TREATMENT_MIX: readonly PlaceholderDonutSegment[] = [
  { labelKey: 'treatmentMix.samples.acupuncture', value: 32, color: 'var(--terra)' },
  { labelKey: 'treatmentMix.samples.massage', value: 24, color: 'var(--sage)' },
  { labelKey: 'treatmentMix.samples.chiropractic', value: 18, color: 'var(--sand)' },
  { labelKey: 'treatmentMix.samples.naturopathy', value: 14, color: 'var(--mist)' },
  { labelKey: 'treatmentMix.samples.cupping', value: 12, color: 'var(--gold)' },
];

export const PLACEHOLDER_TREATMENT_TOTAL = 198;

export const PLACEHOLDER_REVENUE = {
  actual: 24850,
  expected: 31200,
  delta: 8,
  spark: [12, 15, 14, 18, 17, 21, 20, 23, 22, 25],
  currency: '$',
} as const;

export interface PlaceholderActionItem {
  id: string;
  primary: string;
  meta: string;
  initials: string;
}

export const PLACEHOLDER_SOAP_MISSING: readonly PlaceholderActionItem[] = [
  { id: 'jc', primary: 'James Cole', meta: 'Deep Tissue Massage · Yesterday', initials: 'JC' },
  { id: 'na', primary: 'Nora Adams', meta: 'Acupuncture · 2 days ago', initials: 'NA' },
  { id: 'lf', primary: 'Leo Fischer', meta: 'Chiropractic · 3 days ago', initials: 'LF' },
];

export const PLACEHOLDER_NEEDS_SCHEDULE: readonly PlaceholderActionItem[] = [
  { id: 'hw', primary: 'Hannah Wells', meta: 'Last: 1 week ago', initials: 'HW' },
  { id: 'mt', primary: 'Marcus Tan', meta: 'Last: 2 weeks ago', initials: 'MT' },
  { id: 'er', primary: 'Elena Ruiz', meta: 'Last: 5 days ago', initials: 'ER' },
];

export interface PlaceholderBirthday {
  id: string;
  name: string;
  initials: string;
  date: string;
  rel: string;
  turning: number;
}

export const PLACEHOLDER_BIRTHDAYS: readonly PlaceholderBirthday[] = [
  { id: 'mp', name: 'Maya Patel', initials: 'MP', date: 'Jun 3', rel: 'Tomorrow', turning: 34 },
  { id: 'rl', name: 'Robert Lin', initials: 'RL', date: 'Jun 5', rel: 'Thursday', turning: 52 },
  { id: 'ab', name: 'Aisha Bello', initials: 'AB', date: 'Jun 7', rel: 'Saturday', turning: 29 },
];

export interface PlaceholderFollowup {
  id: string;
  name: string;
  initials: string;
  type: string;
  gap: string;
}

export const PLACEHOLDER_FOLLOWUPS: readonly PlaceholderFollowup[] = [
  { id: 'gm', name: 'Grace Miller', initials: 'GM', type: 'Acupuncture', gap: '3.5 mo' },
  { id: 'sw', name: 'Sam Whitfield', initials: 'SW', type: 'Massage', gap: '4 mo' },
  { id: 'op', name: 'Olivia Park', initials: 'OP', type: 'Chiropractic', gap: '5 mo' },
];
