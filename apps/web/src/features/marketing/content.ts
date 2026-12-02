/** Treatment-type example cards: keys match `marketing.types.items.*`; tint picks `--pc-tint-{n}-*`. */
export type TreatmentTypeKey = 'acupuncture' | 'cupping' | 'tuina' | 'herbs';

export type TintIndex = 1 | 2 | 3 | 4;

export interface TreatmentTypeEntry {
  readonly key: TreatmentTypeKey;
  readonly tint: TintIndex;
}

export const TREATMENT_TYPES: readonly TreatmentTypeEntry[] = [
  { key: 'acupuncture', tint: 1 },
  { key: 'cupping', tint: 2 },
  { key: 'tuina', tint: 3 },
  { key: 'herbs', tint: 4 },
];

export type CapabilityKey =
  | 'calendar'
  | 'records'
  | 'summaries'
  | 'reminders'
  | 'receipts'
  | 'assistant';

/** Order and tint follow the approved reference (t1 t2 t3 t1 t4 t3). */
export const CAPABILITY_KEYS: readonly { readonly key: CapabilityKey; readonly tint: TintIndex }[] =
  [
    { key: 'calendar', tint: 1 },
    { key: 'records', tint: 2 },
    { key: 'summaries', tint: 3 },
    { key: 'reminders', tint: 1 },
    { key: 'receipts', tint: 4 },
    { key: 'assistant', tint: 3 },
  ];

export type SecurityKey = 'separation' | 'signIn' | 'documents' | 'connection';

export const SECURITY_KEYS: readonly SecurityKey[] = [
  'separation',
  'signIn',
  'documents',
  'connection',
];

export type FaqKey = 'audience' | 'install' | 'hebrew' | 'reminders' | 'assistant' | 'access';

export const FAQ_KEYS: readonly FaqKey[] = [
  'audience',
  'install',
  'hebrew',
  'reminders',
  'assistant',
  'access',
];
