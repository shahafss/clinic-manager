import { getTranslations } from 'next-intl/server';

import { ButtonLink } from '@/components/ui/ButtonLink/ButtonLink';
import { CenteredMessage } from '@/components/ui/CenteredMessage/CenteredMessage';
import { PastelBand } from '@/components/ui/PastelBand/PastelBand';

import type { JSX } from 'react';

export default async function NotFound(): Promise<JSX.Element> {
  const t = await getTranslations('system.notFound');

  return (
    <PastelBand
      as="main"
      shapes="notFound"
      minHeight="page"
      className="pc-ui"
      data-testid="not-found-page"
    >
      <CenteredMessage
        eyebrow={t('code')}
        title={t('title')}
        actions={
          <ButtonLink href="/" size="lg" data-testid="not-found-home-link">
            {t('home')}
          </ButtonLink>
        }
      >
        {t('body')}
      </CenteredMessage>
    </PastelBand>
  );
}
