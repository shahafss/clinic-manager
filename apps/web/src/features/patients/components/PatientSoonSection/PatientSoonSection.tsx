import type { JSX } from 'react';

import { useTranslations } from 'next-intl';

import { Badge } from '@/components/ui/Badge/Badge';
import { ComingSoon } from '@/components/ui/ComingSoon/ComingSoon';
import type { IconName } from '@/components/ui/Icon/iconPaths';

import { PatientSection } from '../PatientSection/PatientSection';

interface PatientSoonSectionProps {
  /** The DOM id of the section. */
  readonly id: string;
  /** The key under `patients.record.soon`. */
  readonly messageKey: 'points' | 'diagnosis' | 'series' | 'herbs' | 'receipts';
  readonly icon: IconName;
}

/** A "coming soon" section of the patient page; it carries no patient data. */
export function PatientSoonSection({ id, messageKey, icon }: PatientSoonSectionProps): JSX.Element {
  const t = useTranslations('patients.record.soon');
  const tSoon = useTranslations('comingSoon');
  return (
    <PatientSection
      id={id}
      title={t(`${messageKey}.title`)}
      badge={
        <Badge tone="soon" data-testid="coming-soon-badge">
          {tSoon('badge')}
        </Badge>
      }
    >
      <ComingSoon layout="section" icon={icon} body={t(`${messageKey}.body`)} />
    </PatientSection>
  );
}
