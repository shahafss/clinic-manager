export type FeatureKey = 'scheduling' | 'crm' | 'reminders' | 'invoicing';

export interface FeatureEntry {
  readonly icon: string;
  readonly key: FeatureKey;
}

export const FEATURE_ENTRIES: readonly FeatureEntry[] = [
  { icon: 'calendar', key: 'scheduling' },
  { icon: 'users', key: 'crm' },
  { icon: 'bell', key: 'reminders' },
  { icon: 'receipt', key: 'invoicing' },
] as const;
