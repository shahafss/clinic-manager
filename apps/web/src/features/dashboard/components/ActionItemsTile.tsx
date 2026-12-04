'use client';
import { useTranslations, useFormatter } from 'next-intl';

import { initials, splitFullName } from '@clinic/utils/dashboard';
import { isoToDate } from '@clinic/utils/date';

import { useActionItems } from '../hooks/useActionItems';
import type { ActionItem } from '../hooks/useActionItems';
import { SectionHead } from './SectionHead';
import { ActionGroup } from './ActionGroup';
import type { ActionGroupItem } from './ActionGroup';

import type { JSX } from 'react';

export function ActionItemsTile(): JSX.Element {
  const t = useTranslations('dashboard') as unknown as (key: string) => string;
  const format = useFormatter();
  const { data, isPending, isError, refetch } = useActionItems();

  if (isPending) {
    return (
      <div
        className="bg-surface rounded-lg p-7 flex flex-col gap-5"
        aria-busy="true"
        aria-label={t('actionItems.title')}
        data-testid="action-items-skeleton"
      >
        <div className="flex items-center gap-[10px]">
          <div className="cm-shimmer w-8 h-8 rounded-sm" />
          <div className="cm-shimmer rounded-sm w-[130px] h-4" />
        </div>
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex items-center gap-3">
            <div className="cm-shimmer w-8 h-8 rounded-full flex-shrink-0" />
            <div className="flex-1 flex flex-col gap-[5px]">
              <div className="cm-shimmer rounded-sm w-[50%] h-[13px]" />
              <div className="cm-shimmer rounded-sm w-[30%] h-[11px]" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  const items = data?.items ?? [];
  const unconfirmedItems: ActionGroupItem[] = items
    .filter(
      (i): i is Extract<ActionItem, { type: 'unconfirmed_appointment' }> =>
        i.type === 'unconfirmed_appointment',
    )
    .map((i) => {
      const { firstName, lastName } = splitFullName(i.patient.fullName);
      return {
        id: i.appointmentId,
        primary: i.patient.fullName,
        meta: format.dateTime(isoToDate(i.startsAt), {
          month: 'short',
          day: 'numeric',
          hour: 'numeric',
          minute: '2-digit',
        }),
        initials: initials(firstName, lastName),
        ctaKey: 'actionItems.book',
      };
    });

  const soapItems: ActionGroupItem[] = items
    .filter(
      (i): i is Extract<ActionItem, { type: 'missing_soap_note' }> =>
        i.type === 'missing_soap_note',
    )
    .map((i) => {
      const { firstName, lastName } = splitFullName(i.patient.fullName);
      return {
        id: i.appointmentId,
        primary: i.patient.fullName,
        meta: format.dateTime(isoToDate(i.endedAt), { month: 'short', day: 'numeric' }),
        initials: initials(firstName, lastName),
        ctaKey: 'actionItems.add',
      };
    });

  return (
    <section
      className="cm-rise bg-surface rounded-lg p-7 shadow-sm flex flex-col gap-5"
      aria-label={t('actionItems.title')}
      data-testid="action-items-tile"
    >
      <SectionHead titleKey="actionItems.title" subKey="actionItems.sub" icon="note" />

      {isError && (
        <div className="flex flex-col items-center gap-[10px] py-4 text-center" role="alert">
          <p className="m-0 text-ink-2 text-base">{t('actionItems.errorRetry')}</p>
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
        <p className="text-ink-3 text-sm text-center py-4 m-0" data-testid="action-items-empty">
          {t('actionItems.empty')}
        </p>
      )}

      {!isError && items.length > 0 && (
        <div className="flex flex-col gap-5">
          {unconfirmedItems.length > 0 && (
            <ActionGroup
              labelKey="actionItems.unconfirmedLabel"
              tone="var(--gold)"
              count={unconfirmedItems.length}
              items={unconfirmedItems}
            />
          )}
          {soapItems.length > 0 && (
            <ActionGroup
              labelKey="actionItems.soapGapLabel"
              tone="var(--terra)"
              count={soapItems.length}
              items={soapItems}
            />
          )}
        </div>
      )}
    </section>
  );
}
