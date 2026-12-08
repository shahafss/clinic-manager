'use client';

import * as Sentry from '@sentry/nextjs';
import { useTranslations } from 'next-intl';
import { useEffect, type JSX } from 'react';

import { Button } from '@/components/ui/Button/Button';
import { CenteredMessage } from '@/components/ui/CenteredMessage/CenteredMessage';
import { Icon } from '@/components/ui/Icon/Icon';

interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function LocaleError({ error, reset }: ErrorPageProps): JSX.Element {
  const t = useTranslations('system.error');

  useEffect(() => {
    Sentry.captureException(error);
  }, [error]);

  return (
    <div
      className="pc-ui flex min-h-[var(--page-height)] w-full items-center justify-center bg-pc-ground px-[16px] py-[28px] sm:px-[40px]"
      data-testid="error-boundary"
    >
      <CenteredMessage
        icon={<Icon name="alert" size={36} className="text-pc-err" />}
        title={t('title')}
        actions={
          <Button size="lg" onClick={reset} data-testid="error-boundary-retry">
            {t('retry')}
          </Button>
        }
        footnote={
          error.digest ? (
            <bdi dir="ltr" data-testid="error-reference">
              {error.digest}
            </bdi>
          ) : undefined
        }
      >
        {t('body')}
      </CenteredMessage>
    </div>
  );
}
