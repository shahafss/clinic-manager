'use client';

import { useTranslations } from 'next-intl';

import { TreatmentMixTileSkeleton } from '../skeletons/TreatmentMixTileSkeleton';
import { useDashboardMetrics } from '../hooks/useDashboardMetrics';
import { Donut } from './charts/Donut';
import { Legend } from './Legend';
import { SectionHead } from './SectionHead';
import styles from './TreatmentMixTile.module.css';

/**
 * Renders the treatment-type distribution donut for the current month using
 * live data from `GET /dashboard/metrics`. Each segment represents one
 * treatment type's appointment count, ordered most-to-least popular.
 */
export function TreatmentMixTile(): JSX.Element {
  const t = useTranslations('dashboard') as unknown as (key: string) => string;
  const { data, isPending, isError, refetch } = useDashboardMetrics();

  if (isPending) {
    return <TreatmentMixTileSkeleton />;
  }

  if (isError || !data) {
    return (
      <section className={`${styles.tile} cm-rise`} aria-label={t('treatmentMix.title')}>
        <SectionHead titleKey="treatmentMix.title" subKey="treatmentMix.sub" icon="pulse" />
        <p className={styles.errorMsg}>{t('errorRetry')}</p>
        <button type="button" className={styles.retryBtn} onClick={() => refetch()}>
          {t('retry')}
        </button>
      </section>
    );
  }

  const mix = data.treatmentMix;
  const total = mix.reduce((sum, s) => sum + s.count, 0);

  if (mix.length === 0) {
    return (
      <section className={`${styles.tile} cm-rise`} aria-label={t('treatmentMix.title')}>
        <SectionHead titleKey="treatmentMix.title" subKey="treatmentMix.sub" icon="pulse" />
        <p className={styles.empty}>{t('treatmentMix.empty')}</p>
      </section>
    );
  }

  const donutSegments = mix.map((s) => ({
    value: s.count,
    color: s.color,
    labelKey: s.name,
  }));

  const legendItems = mix.map((s) => ({
    color: s.color,
    label: s.name,
    value: s.count,
  }));

  return (
    <section className={`${styles.tile} cm-rise`} aria-label={t('treatmentMix.title')}>
      <SectionHead titleKey="treatmentMix.title" subKey="treatmentMix.sub" icon="pulse" />

      <div className={styles.body}>
        <Donut segments={donutSegments} size={132} thickness={16}>
          <span className={`${styles.donutCenter} cm-num`}>{total}</span>
          <span className={styles.donutSub}>{t('treatmentMix.centerLabel')}</span>
        </Donut>

        <Legend items={legendItems} />
      </div>
    </section>
  );
}
