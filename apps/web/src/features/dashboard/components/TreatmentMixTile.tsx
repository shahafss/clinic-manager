'use client';
import { useTranslations } from 'next-intl';

import { TreatmentMixTileSkeleton } from '../skeletons/TreatmentMixTileSkeleton';
import { useDashboardMetrics } from '../hooks/useDashboardMetrics';
import { Donut } from './charts/Donut';
import { Legend } from './Legend';
import { SectionHead } from './SectionHead';

import type { JSX } from 'react';

export function TreatmentMixTile(): JSX.Element {
  const t = useTranslations('dashboard') as unknown as (key: string) => string;
  const { data, isPending, isError, refetch } = useDashboardMetrics();

  if (isPending) {
    return <TreatmentMixTileSkeleton />;
  }

  if (isError || !data) {
    return (
      <section
        className="cm-rise relative bg-[linear-gradient(160deg,var(--surface)_60%,var(--sand-soft))] rounded-lg p-7 shadow-sm flex flex-col gap-4"
        aria-label={t('treatmentMix.title')}
      >
        <SectionHead titleKey="treatmentMix.title" subKey="treatmentMix.sub" icon="pulse" />
        <p className="text-[13px] text-ink-3 m-0 mb-2">{t('errorRetry')}</p>
        <button
          type="button"
          className="self-start bg-transparent border border-clay rounded-sm text-clay cursor-pointer text-[13px] py-1 px-3"
          onClick={() => refetch()}
        >
          {t('retry')}
        </button>
      </section>
    );
  }

  const mix = data.treatmentMix;
  const total = mix.reduce((sum, s) => sum + s.count, 0);

  if (mix.length === 0) {
    return (
      <section
        className="cm-rise relative bg-[linear-gradient(160deg,var(--surface)_60%,var(--sand-soft))] rounded-lg p-7 shadow-sm flex flex-col gap-4"
        aria-label={t('treatmentMix.title')}
      >
        <SectionHead titleKey="treatmentMix.title" subKey="treatmentMix.sub" icon="pulse" />
        <p className="text-[13px] text-ink-3 m-0">{t('treatmentMix.empty')}</p>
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
    <section
      className="cm-rise relative bg-[linear-gradient(160deg,var(--surface)_60%,var(--sand-soft))] rounded-lg p-7 shadow-sm flex flex-col gap-4"
      aria-label={t('treatmentMix.title')}
    >
      <SectionHead titleKey="treatmentMix.title" subKey="treatmentMix.sub" icon="pulse" />

      <div className="flex items-center gap-7 flex-wrap">
        <Donut segments={donutSegments} size={132} thickness={16}>
          <span className="cm-num text-[24px] font-bold text-ink leading-none">{total}</span>
          <span className="text-[11px] text-ink-3">{t('treatmentMix.centerLabel')}</span>
        </Donut>

        <Legend items={legendItems} />
      </div>
    </section>
  );
}
