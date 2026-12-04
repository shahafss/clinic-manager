'use client';
import { useTranslations } from 'next-intl';

import { initials, splitFullName } from '@clinic/utils/dashboard';

import { useFollowUps } from '../hooks/useFollowUps';
import { SectionHead } from './SectionHead';
import { Avatar } from '../atoms/Avatar';

import type { JSX } from 'react';

export function FollowupsTile(): JSX.Element {
  const t = useTranslations('dashboard') as unknown as (
    key: string,
    params?: Record<string, unknown>,
  ) => string;
  const { data, isPending, isError, refetch } = useFollowUps(4);

  if (isPending) {
    return (
      <div
        className="bg-surface rounded-lg p-7 flex flex-col gap-4"
        aria-busy="true"
        aria-label={t('followups.title')}
        data-testid="followups-skeleton"
      >
        <div className="flex items-center gap-[10px]">
          <div className="cm-shimmer w-8 h-8 rounded-sm" />
          <div className="cm-shimmer rounded-sm w-[110px] h-4" />
        </div>
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex items-center gap-3">
            <div className="cm-shimmer w-[34px] h-[34px] rounded-full flex-shrink-0" />
            <div className="flex-1 flex flex-col gap-[5px]">
              <div className="cm-shimmer rounded-sm w-[55%] h-[13px]" />
              <div className="cm-shimmer rounded-sm w-[35%] h-[11px]" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  const items = data?.items ?? [];

  return (
    <section
      className="cm-rise bg-surface rounded-lg p-7 shadow-sm flex flex-col gap-4"
      aria-label={t('followups.title')}
      data-testid="followups-tile"
    >
      <SectionHead titleKey="followups.title" subKey="followups.sub" icon="refresh" />

      {isError && (
        <div className="flex flex-col items-center gap-[10px] py-4 text-center" role="alert">
          <p className="m-0 text-ink-2 text-base">{t('followups.errorRetry')}</p>
          <button
            type="button"
            className="text-sm font-semibold text-terra bg-terra-soft border-none rounded-pill py-[6px] px-4 cursor-pointer transition-colors duration-[150ms] ease-linear hover:bg-[color-mix(in_srgb,var(--terra)_18%,white)]"
            onClick={() => refetch()}
          >
            {t('retry')}
          </button>
        </div>
      )}

      {!isError && items.length === 0 && (
        <p className="text-ink-3 text-base text-center py-6 m-0" data-testid="followups-empty">
          {t('followups.empty')}
        </p>
      )}

      {!isError && items.length > 0 && (
        <ul className="list-none m-0 p-0 flex flex-col gap-1">
          {items.map((item) => {
            const { firstName, lastName } = splitFullName(item.patient.fullName);
            const weeksLabel =
              item.weeksSinceLastVisit === 1
                ? t('followups.oneWeekAgo')
                : t('followups.weeksAgo', { count: item.weeksSinceLastVisit });

            return (
              <li
                key={item.patient.id}
                className="flex items-center gap-[11px] py-[7px] px-2 rounded-sm transition-colors duration-[180ms] ease hover:bg-surface-2"
              >
                <Avatar initials={initials(firstName, lastName)} color="var(--mist)" size={34} />
                <div className="flex-1 min-w-0 flex flex-col">
                  <span className="text-[13.5px] font-bold text-ink whitespace-nowrap overflow-hidden text-ellipsis">
                    {item.patient.fullName}
                  </span>
                  <span className="text-[11.5px] text-ink-3">{item.patient.phoneE164}</span>
                </div>
                <span className="text-[12px] font-bold text-clay bg-[color-mix(in_srgb,var(--clay)_12%,white)] py-[3px] px-[10px] rounded-pill whitespace-nowrap flex-shrink-0">
                  {weeksLabel}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
