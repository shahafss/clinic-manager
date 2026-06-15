'use client';

import { useTranslations } from 'next-intl';

import { LeafIcon } from '@/components/ui/icons/LeafIcon';
import { PlusIcon } from '@/components/ui/icons/PlusIcon';

interface TreatmentTypeEmptyStateProps {
  onAdd: () => void;
}

export function TreatmentTypeEmptyState({ onAdd }: TreatmentTypeEmptyStateProps): JSX.Element {
  const t = useTranslations('treatmentTypes.emptyState');

  return (
    <div className="text-center py-14 px-6">
      <div className="w-14 h-14 rounded-xl bg-terra-soft text-terra flex items-center justify-center mx-auto mb-4">
        <LeafIcon size={26} strokeWidth={1.7} />
      </div>
      <div className="font-display text-lg font-bold text-ink">{t('title')}</div>
      <p className="text-base text-ink-3 mt-1.5 mb-4 max-w-xs mx-auto leading-snug">
        {t('description')}
      </p>
      <button
        type="button"
        onClick={onAdd}
        className="inline-flex items-center gap-2 px-4 py-2 bg-terra text-white font-semibold text-sm rounded-pill border-0 cursor-pointer transition-colors duration-fast hover:bg-terra-700"
      >
        <PlusIcon size={16} />
        {t('addButton')}
      </button>
    </div>
  );
}
