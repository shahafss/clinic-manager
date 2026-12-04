'use client';
import { useTranslations } from 'next-intl';

import type { JSX } from 'react';

export function TreatmentTypeListHeader(): JSX.Element {
  const t = useTranslations('treatmentTypes.listHeader');
  const cellClass = 'text-2xs font-bold tracking-widest uppercase text-ink-3';

  return (
    <div className="hidden sm:grid sm:grid-cols-[minmax(0,1fr)_90px_104px_140px_auto] sm:gap-3 sm:px-4 pb-3 border-b border-line mb-1">
      <span className={cellClass}>{t('treatment')}</span>
      <span className={cellClass}>{t('duration')}</span>
      <span className={cellClass}>{t('price')}</span>
      <span className={cellClass}>{t('status')}</span>
      <span className={`${cellClass} text-end`}>{t('actions')}</span>
    </div>
  );
}
