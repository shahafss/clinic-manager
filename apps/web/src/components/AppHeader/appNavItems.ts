import type { AppRouteSegment } from '@/lib/routes';
import type { IconName } from '@/components/ui/Icon/iconPaths';

export interface AppNavItem {
  readonly segment: AppRouteSegment;
  readonly href: string;
  readonly labelKey:
    | 'nav.dashboard'
    | 'nav.calendar'
    | 'nav.patients'
    | 'nav.treatmentTypes'
    | 'nav.reminders'
    | 'nav.receipts';
  readonly icon: IconName;
}

export const APP_NAV_ITEMS: readonly AppNavItem[] = [
  { segment: 'dashboard', href: '/dashboard', labelKey: 'nav.dashboard', icon: 'home' },
  { segment: 'calendar', href: '/calendar', labelKey: 'nav.calendar', icon: 'cal' },
  { segment: 'patients', href: '/patients', labelKey: 'nav.patients', icon: 'people' },
  {
    segment: 'treatment-types',
    href: '/treatment-types',
    labelKey: 'nav.treatmentTypes',
    icon: 'leaf',
  },
  { segment: 'reminders', href: '/reminders', labelKey: 'nav.reminders', icon: 'chat' },
  { segment: 'receipts', href: '/receipts', labelKey: 'nav.receipts', icon: 'receipt' },
];
