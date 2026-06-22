'use client';

import { useTranslations } from 'next-intl';

import { useCurrentUser } from '@/features/auth/api/useCurrentUser';

export function DashboardPageClient(): JSX.Element {
  const t = useTranslations('dashboard');
  const { data: user } = useCurrentUser();

  return (
    <div className="cm-root w-full min-h-[calc(100vh-71px)] bg-canvas" data-testid="dashboard-page">
      <div className="pt-[26px] px-10 pb-9 flex flex-col gap-6 max-lg:pt-6 max-lg:px-6 max-lg:pb-8">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold text-ink font-display">
            {t('greeting', { name: user?.fullName?.split(' ')[0] ?? '' })}
          </h1>
          <p className="text-base text-ink-2">{t('greetingSubtitle')}</p>
        </div>

        <div className="flex items-center justify-center min-h-[40vh] rounded-2xl border border-line bg-surface text-center p-10">
          <div className="flex flex-col items-center gap-3 max-w-sm">
            <span
              className="w-14 h-14 rounded-2xl bg-terra text-white flex items-center justify-center text-2xl"
              aria-hidden="true"
            >
              🚀
            </span>
            <h2 className="text-lg font-semibold text-ink font-display">{t('brand')}</h2>
            <p className="text-sm text-ink-2">{t('emptyState')}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
