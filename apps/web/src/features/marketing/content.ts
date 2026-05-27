export type FeatureKey = 'scheduling' | 'crm' | 'soapNotes' | 'vault' | 'reminders' | 'invoicing';

export type FeatureNumber = '01' | '02' | '03' | '04' | '05' | '06';

export interface FeatureEntry {
  readonly icon: string;
  readonly key: FeatureKey;
  readonly n: FeatureNumber;
  readonly wide?: boolean;
}

export const FEATURE_ENTRIES: readonly FeatureEntry[] = [
  { icon: 'calendar', key: 'scheduling', n: '01', wide: true },
  { icon: 'users', key: 'crm', n: '02' },
  { icon: 'note', key: 'soapNotes', n: '03' },
  { icon: 'lock', key: 'vault', n: '04' },
  { icon: 'bell', key: 'reminders', n: '05' },
  { icon: 'receipt', key: 'invoicing', n: '06' },
] as const;
