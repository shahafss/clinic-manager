'use client';
import { useTranslations, useFormatter } from 'next-intl';

import { isoToDate, todayIsoDate } from '@clinic/utils/date';
import { initials, splitFullName } from '@clinic/utils/dashboard';

import { useBirthdays } from '../hooks/useBirthdays';
import { SectionHead } from './SectionHead';
import { Avatar } from '../atoms/Avatar';

import type { JSX } from 'react';

function relativeLabel(
  nextBirthday: string,
  today: string,
  t: (key: string, params?: Record<string, unknown>) => string,
  format: ReturnType<typeof useFormatter>,
): string {
  if (nextBirthday === today) return t('birthdays.today');
  const todayDate = isoToDate(`${today}T00:00:00`);
  const bdayDate = isoToDate(`${nextBirthday}T00:00:00`);
  const diffDays = Math.round((bdayDate.getTime() - todayDate.getTime()) / 86_400_000);
  if (diffDays === 1) return t('birthdays.tomorrow');
  if (diffDays <= 6) return t('birthdays.inDays', { count: diffDays });
  return format.dateTime(bdayDate, { month: 'short', day: 'numeric' });
}

export function BirthdaysTile(): JSX.Element {
  const t = useTranslations('dashboard') as unknown as (
    key: string,
    params?: Record<string, unknown>,
  ) => string;
  const format = useFormatter();
  const { data, isPending, isError, refetch } = useBirthdays(7);

  if (isPending) {
    return (
      <div
        className="bg-surface rounded-lg p-7 flex flex-col gap-4"
        aria-busy="true"
        aria-label={t('birthdays.title')}
        data-testid="birthdays-skeleton"
      >
        <div className="flex items-center gap-[10px]">
          <div className="cm-shimmer w-8 h-8 rounded-sm" />
          <div className="cm-shimmer rounded-sm w-[100px] h-4" />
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
  const today = todayIsoDate();

  return (
    <section
      className="cm-rise bg-surface rounded-lg p-7 shadow-sm flex flex-col gap-4"
      aria-label={t('birthdays.title')}
      data-testid="birthdays-tile"
    >
      <SectionHead titleKey="birthdays.title" subKey="birthdays.sub" icon="cake" />

      {isError && (
        <div className="flex flex-col items-center gap-[10px] py-4 text-center" role="alert">
          <p className="m-0 text-ink-2 text-base">{t('birthdays.errorRetry')}</p>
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
        <p className="text-ink-3 text-base text-center py-6 m-0" data-testid="birthdays-empty">
          {t('birthdays.empty')}
        </p>
      )}

      {!isError && items.length > 0 && (
        <ul className="list-none m-0 p-0 flex flex-col gap-1">
          {items.map((item) => {
            const { firstName, lastName } = splitFullName(item.patient.fullName);
            const rel = relativeLabel(item.nextBirthday, today, t, format);
            return (
              <li
                key={item.patient.id}
                className="flex items-center gap-[11px] py-[7px] px-2 rounded-sm transition-colors duration-[180ms] ease hover:bg-surface-2"
              >
                <Avatar initials={initials(firstName, lastName)} color="var(--gold)" size={34} />
                <div className="flex-1 min-w-0 flex flex-col">
                  <span className="text-[13.5px] font-bold text-ink whitespace-nowrap overflow-hidden text-ellipsis">
                    {item.patient.fullName}
                  </span>
                  <span className="text-[11.5px] text-ink-3">
                    {t('birthdays.turning', { age: item.turningAge })}
                  </span>
                </div>
                <span className="text-[10.5px] font-bold text-gold bg-gold-soft py-[3px] px-[9px] rounded-pill whitespace-nowrap flex-shrink-0">
                  {rel}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
