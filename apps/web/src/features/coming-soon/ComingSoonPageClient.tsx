'use client';

import type { JSX } from 'react';

import { useTranslations } from 'next-intl';

import { ButtonLink } from '@/components/ui/ButtonLink/ButtonLink';
import { ComingSoon } from '@/components/ui/ComingSoon/ComingSoon';
import type { IconName } from '@/components/ui/Icon/iconPaths';
import { PastelBand } from '@/components/ui/PastelBand/PastelBand';

type ComingSoonFeature = 'reminders' | 'receipts';

interface ComingSoonPageClientProps {
  readonly feature: ComingSoonFeature;
}

const FEATURE_ICONS: Record<ComingSoonFeature, IconName> = {
  reminders: 'chat',
  receipts: 'receipt',
};

export function ComingSoonPageClient({ feature }: ComingSoonPageClientProps): JSX.Element {
  const t = useTranslations('comingSoon');
  return (
    <PastelBand
      as="main"
      shapes="soon"
      minHeight="page"
      className="pc-ui"
      data-testid="coming-soon-page"
      data-feature={feature}
    >
      <ComingSoon
        icon={FEATURE_ICONS[feature]}
        title={t(`${feature}.title`)}
        body={t(`${feature}.body`)}
        action={
          <ButtonLink href="/dashboard" variant="secondary" data-testid="coming-soon-back">
            {t('back')}
          </ButtonLink>
        }
      />
    </PastelBand>
  );
}
