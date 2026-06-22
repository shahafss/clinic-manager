'use client';

import { useTranslations } from 'next-intl';

import { useCurrentUser } from '@/features/auth/api/useCurrentUser';

export function SettingsPageClient(): JSX.Element {
  const t = useTranslations('settings');
  const { data: user } = useCurrentUser();

  return (
    <div className="cm-root w-full min-h-[calc(100vh-71px)] bg-canvas" data-testid="settings-page">
      <div className="pt-[26px] px-10 pb-9 flex flex-col gap-6 max-lg:pt-6 max-lg:px-6 max-lg:pb-8">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold text-ink font-display">{t('title')}</h1>
          <p className="text-base text-ink-2">{t('subtitle')}</p>
        </div>

        {user && (
          <div className="rounded-2xl border border-line bg-surface p-6 flex flex-col gap-4 max-w-lg">
            <h2 className="text-base font-semibold text-ink">{t('profile.title')}</h2>
            <dl className="flex flex-col gap-3">
              <div className="flex flex-col gap-0.5">
                <dt className="text-xs font-medium text-ink-3 uppercase tracking-wide">
                  {t('profile.name')}
                </dt>
                <dd className="text-sm text-ink">{user.fullName}</dd>
              </div>
              <div className="flex flex-col gap-0.5">
                <dt className="text-xs font-medium text-ink-3 uppercase tracking-wide">
                  {t('profile.email')}
                </dt>
                <dd className="text-sm text-ink">{user.email}</dd>
              </div>
              <div className="flex flex-col gap-0.5">
                <dt className="text-xs font-medium text-ink-3 uppercase tracking-wide">
                  {t('profile.role')}
                </dt>
                <dd className="text-sm text-ink">{user.role}</dd>
              </div>
            </dl>
          </div>
        )}
      </div>
    </div>
  );
}
