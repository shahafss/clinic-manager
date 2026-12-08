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

// Scoped to the (app) route group so a crash in the calendar or patient table
// does NOT unmount the SiteHeader shell — recovery stays in-shell.
export default function AppError({ error, reset }: ErrorPageProps): JSX.Element {
  const t = useTranslations('system.error');

  useEffect(() => {
    Sentry.captureException(error);
  }, [error]);

  return (
    <main
      className="pc-ui flex min-h-[var(--page-height)] w-full items-center justify-center bg-pc-ground px-[16px] py-[28px] sm:px-[40px]"
      data-testid="app-error-boundary"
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
    </main>
  );
}
