'use client';

import { useTranslations, useFormatter } from 'next-intl';

import { progressFraction } from '@clinic/utils/dashboard';

import { ProgressRing } from './charts/ProgressRing';
import { Sparkline } from './charts/Sparkline';
import { SectionHead } from './SectionHead';
import { Delta } from '../atoms/Delta';
import { ComingSoonOverlay } from './ComingSoonOverlay';
import { PLACEHOLDER_REVENUE } from '../placeholderData';
import styles from './RevenueTile.module.css';

/**
 * Gap tile: revenue ring + sparkline. Illustrative placeholder data behind a
 * "Coming Soon" overlay until the M8.1 analytics endpoint exists (FR-110, D1).
 */
export function RevenueTile(): JSX.Element {
  const t = useTranslations('dashboard');
  const format = useFormatter();

  const { actual, expected, delta, spark, currency } = PLACEHOLDER_REVENUE;
  const pct = Math.round(progressFraction(actual, expected) * 100);

  return (
    <section className={`${styles.tile} cm-rise`} aria-label={t('revenue.title')}>
      <ComingSoonOverlay />

      <SectionHead titleKey="revenue.title" icon="receipt" />

      <div className={styles.body}>
        <ProgressRing value={actual} max={expected} size={104} thickness={12}>
          <span className={`${styles.pct} cm-num`}>{pct}%</span>
          <span className={styles.pctSub}>{t('revenue.toGoal')}</span>
        </ProgressRing>

        <div className={styles.detail}>
          <div className={`${styles.amount} cm-num`}>
            {currency}
            {format.number(actual)}
          </div>
          <p className={styles.expected}>
            {t('revenue.ofExpected', { amount: `${currency}${format.number(expected)}` })}
          </p>
          <Delta value={delta} />
          <div className={styles.spark}>
            <Sparkline data={[...spark]} color="var(--clay)" width={200} height={34} />
          </div>
        </div>
      </div>
    </section>
  );
}
