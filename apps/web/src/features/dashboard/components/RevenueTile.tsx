'use client';
import { useTranslations, useFormatter } from 'next-intl';

import { progressFraction } from '@clinic/utils/dashboard';

import { ProgressRing } from './charts/ProgressRing';
import { Sparkline } from './charts/Sparkline';
import { SectionHead } from './SectionHead';
import { Delta } from '../atoms/Delta';
import { ComingSoonOverlay } from './ComingSoonOverlay';
import { PLACEHOLDER_REVENUE } from '../placeholderData';

import type { JSX } from 'react';

export function RevenueTile(): JSX.Element {
  const t = useTranslations('dashboard');
  const format = useFormatter();

  const { actual, expected, delta, spark, currency } = PLACEHOLDER_REVENUE;
  const pct = Math.round(progressFraction(actual, expected) * 100);

  return (
    <section
      className="cm-rise relative bg-surface rounded-lg p-7 shadow-sm flex flex-col gap-4"
      aria-label={t('revenue.title')}
    >
      <ComingSoonOverlay />

      <SectionHead titleKey="revenue.title" icon="receipt" />

      <div className="flex items-center gap-6 flex-wrap">
        <ProgressRing value={actual} max={expected} size={104} thickness={12}>
          <span className="cm-num text-[22px] font-bold text-ink leading-none">{pct}%</span>
          <span className="text-[10px] font-semibold text-ink-2">{t('revenue.toGoal')}</span>
        </ProgressRing>

        <div className="flex-1 min-w-[140px]">
          <div className="cm-num text-[30px] font-bold text-ink leading-[1.05]">
            {currency}
            {format.number(actual)}
          </div>
          <p className="text-[13px] text-ink-2 mt-1 mb-2">
            {t('revenue.ofExpected', { amount: `${currency}${format.number(expected)}` })}
          </p>
          <Delta value={delta} />
          <div className="mt-2">
            <Sparkline data={[...spark]} color="var(--clay)" width={200} height={34} />
          </div>
        </div>
      </div>
    </section>
  );
}
