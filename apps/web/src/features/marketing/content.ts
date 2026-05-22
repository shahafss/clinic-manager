export interface FeatureHighlight {
  readonly icon: string;
  readonly title: string;
  readonly description: string;
}

export const HERO_HEADLINE = 'Run your clinic, not your spreadsheets.';

export const HERO_SUBCOPY =
  'Appointments, patient records, WhatsApp reminders, and invoicing — beautifully organised in one place for independent practitioners.';

export const HERO_CTA_LABEL = 'Get started free';

export const FEATURE_HIGHLIGHTS: readonly FeatureHighlight[] = [
  {
    icon: 'calendar',
    title: 'Smart scheduling',
    description:
      'Drag-and-drop appointments, recurring series, and double-booking prevention — so your calendar always makes sense.',
  },
  {
    icon: 'users',
    title: 'Patient mini-CRM',
    description:
      'Searchable patient directory, detailed profiles, SOAP notes, and secure file attachments — everything in one place.',
  },
  {
    icon: 'bell',
    title: 'WhatsApp reminders',
    description:
      'Automated appointment reminders via WhatsApp that patients can confirm with a single reply — fewer no-shows, less chasing.',
  },
  {
    icon: 'receipt',
    title: 'Instant invoicing',
    description:
      'Generate receipts with one click and send them directly to patients through your existing accounting software.',
  },
] as const;
