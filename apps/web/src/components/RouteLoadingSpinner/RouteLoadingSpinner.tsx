import { useTranslations } from 'next-intl';

import { Spinner } from '@/components/ui/Spinner/Spinner';

import type { JSX } from 'react';

export function RouteLoadingSpinner(): JSX.Element {
  const t = useTranslations('common');

  return (
    <div
      className="pc-ui flex min-h-[var(--page-height)] items-center justify-center"
      data-testid="route-loading-spinner"
    >
      <Spinner size="lg" tone="teal" label={t('loading')} />
    </div>
  );
}
