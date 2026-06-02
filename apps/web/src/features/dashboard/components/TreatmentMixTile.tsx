'use client';

import { useTranslations } from 'next-intl';

import { Donut } from './charts/Donut';
import { Legend } from './Legend';
import { SectionHead } from './SectionHead';
import { ComingSoonOverlay } from './ComingSoonOverlay';
import { PLACEHOLDER_TREATMENT_MIX, PLACEHOLDER_TREATMENT_TOTAL } from '../placeholderData';
import styles from './TreatmentMixTile.module.css';

/**
 * Gap tile: treatment-mix donut. Renders illustrative placeholder data behind
 * a "Coming Soon" overlay until the M8.1 analytics endpoint exists (FR-110, D1).
 */
export function TreatmentMixTile(): JSX.Element {
  const t = useTranslations('dashboard') as unknown as (key: string) => string;

  const donutSegmentsData = PLACEHOLDER_TREATMENT_MIX.map((s) => ({
    value: s.value,
    color: s.color,
    labelKey: t(s.labelKey),
  }));

  const legendItems = PLACEHOLDER_TREATMENT_MIX.map((s) => ({
    color: s.color,
    labelKey: s.labelKey,
    value: `${s.value}%`,
  }));

  return (
    <section className={`${styles.tile} cm-rise`} aria-label={t('treatmentMix.title')}>
      <ComingSoonOverlay />

      <SectionHead titleKey="treatmentMix.title" subKey="treatmentMix.sub" icon="pulse" />

      <div className={styles.body}>
        <Donut segments={donutSegmentsData} size={132} thickness={16}>
          <span className={`${styles.donutCenter} cm-num`}>{PLACEHOLDER_TREATMENT_TOTAL}</span>
          <span className={styles.donutSub}>{t('treatmentMix.centerLabel')}</span>
        </Donut>

        <Legend items={legendItems} />
      </div>
    </section>
  );
}
