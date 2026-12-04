'use client';
import { useTranslations, useFormatter } from 'next-intl';

import { initials, splitFullName } from '@clinic/utils/dashboard';
import { isoToDate } from '@clinic/utils/date';

import { useDashboardActivity } from '../hooks/useDashboardActivity';
import { ActivityTileSkeleton } from '../skeletons/ActivityTileSkeleton';
import { SectionHead } from './SectionHead';
import { Avatar } from '../atoms/Avatar';

import type { JSX } from 'react';

export function ActivityTile(): JSX.Element {
  const t = useTranslations('dashboard') as unknown as (key: string) => string;
  const format = useFormatter();

  const { data, isPending, isError, refetch } = useDashboardActivity(10);

  if (isPending) {
    return <ActivityTileSkeleton />;
  }

  return (
    <section
      className="cm-rise bg-surface rounded-lg p-7 shadow-sm flex flex-col"
      aria-label={t('activity.title')}
      data-testid="activity-tile"
    >
      <SectionHead titleKey="activity.title" subKey="activity.subtitle" icon="pulse" />

      {isError && (
        <div
          className="flex flex-col items-center gap-[10px] py-6 text-center"
          role="alert"
          data-testid="activity-error"
        >
          <p className="m-0 text-ink-2 text-base">{t('activity.errorRetry')}</p>
          <button
            type="button"
            className="text-sm font-semibold text-terra bg-terra-soft border-none rounded-pill py-[6px] px-4 cursor-pointer transition-colors duration-[150ms] ease-linear hover:bg-[color-mix(in_srgb,var(--terra)_18%,white)] focus-visible:outline-2 focus-visible:outline focus-visible:outline-terra focus-visible:outline-offset-2"
            data-testid="activity-retry"
            onClick={() => refetch()}
          >
            {t('retry')}
          </button>
        </div>
      )}

      {!isError && data?.items.length === 0 && (
        <p className="text-ink-3 text-base text-center py-8 m-0" data-testid="activity-empty">
          {t('activity.empty')}
        </p>
      )}

      {!isError && data && data.items.length > 0 && (
        <ul
          className="cm-scroll flex-1 overflow-y-auto max-h-[340px] p-0 m-0 list-none flex flex-col gap-[2px]"
          aria-label={t('activity.title')}
        >
          {data.items.map((item) => {
            const name = item.patientName;
            const avatarColor = item.type === 'patient_added' ? 'var(--teal)' : 'var(--terra)';
            const label =
              item.type === 'patient_added' ? t('activity.patientAdded') : t('activity.soapNote');
            const time = format.dateTime(isoToDate(item.occurredAt), {
              month: 'short',
              day: 'numeric',
              hour: 'numeric',
              minute: '2-digit',
            });

            return (
              <li
                key={`${item.type}-${item.id}`}
                className="flex items-center gap-[11px] py-[7px] px-2 rounded-sm transition-colors duration-[180ms] ease hover:bg-surface-2"
              >
                <Avatar
                  initials={initials(splitFullName(name).firstName, splitFullName(name).lastName)}
                  color={avatarColor}
                  size={34}
                />
                <div className="flex-1 min-w-0 flex flex-col">
                  <span className="text-[13.5px] font-bold text-ink whitespace-nowrap overflow-hidden text-ellipsis">
                    {name}
                  </span>
                  <span className="text-[11.5px] text-ink-3">{label}</span>
                </div>
                <span className="text-[11px] text-ink-3 flex-shrink-0 whitespace-nowrap">
                  {time}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
