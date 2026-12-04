'use client';

import { type schemas } from '@clinic/shared';
import { useTranslations } from 'next-intl';
import { useState, type JSX } from 'react';

import { PlusIcon } from '@/components/ui/icons/PlusIcon';
import {
  useTreatmentTypeList,
  useToggleTreatmentTypeStatus,
} from '@/features/calendar/api/useTreatmentTypes';
import { TreatmentTypeEmptyState } from '@/features/treatment-types/components/TreatmentTypeEmptyState/TreatmentTypeEmptyState';
import {
  TreatmentTypeFilter,
  type TreatmentTypeFilterValue,
} from '@/features/treatment-types/components/TreatmentTypeFilter/TreatmentTypeFilter';
import { TreatmentTypeListHeader } from '@/features/treatment-types/components/TreatmentTypeListHeader/TreatmentTypeListHeader';
import { TreatmentTypeModal } from '@/features/treatment-types/components/TreatmentTypeModal/TreatmentTypeModal';
import { TreatmentTypeRow } from '@/features/treatment-types/components/TreatmentTypeRow/TreatmentTypeRow';
import { Button } from '@/features/treatment-types/primitives/Button/Button';

type ModalState =
  { mode: 'add'; initial?: undefined } | { mode: 'edit'; initial: schemas.TreatmentTypeResponse };

export function TreatmentTypesPageClient(): JSX.Element {
  const t = useTranslations('treatmentTypes.page');
  const [filter, setFilter] = useState<TreatmentTypeFilterValue>('all');
  const [modal, setModal] = useState<ModalState | null>(null);

  const { data: allTypes = [], isLoading, isError } = useTreatmentTypeList(true);
  const toggleStatus = useToggleTreatmentTypeStatus();

  const counts = {
    all: allTypes.length,
    active: allTypes.filter((tt) => tt.isActive).length,
    inactive: allTypes.filter((tt) => !tt.isActive).length,
  };

  // Filter then sort: active rows always appear before inactive in the 'all' view.
  const visibleRows = allTypes
    .filter((tt) => {
      if (filter === 'active') return tt.isActive;
      if (filter === 'inactive') return !tt.isActive;
      return true;
    })
    .sort((a, b) => {
      if (a.isActive === b.isActive) return 0;
      return a.isActive ? -1 : 1;
    });

  const openAdd = () => setModal({ mode: 'add' });
  const openEdit = (tt: schemas.TreatmentTypeResponse) => setModal({ mode: 'edit', initial: tt });
  const closeModal = () => setModal(null);

  const handleToggleStatus = (id: string, isActive: boolean) => {
    toggleStatus.mutate({ id, isActive });
  };

  return (
    <div className="flex flex-col px-10 py-7 max-w-[1320px] mx-auto w-full max-sm:px-4 max-sm:py-5">
      {/* Page header */}
      <div className="flex items-end justify-between gap-4 max-sm:flex-col max-sm:items-start">
        <div>
          <div className="cm-kicker mb-2">{t('kicker')}</div>
          <h1 className="font-display text-[34px] font-bold text-ink m-0 leading-[1.04] max-sm:text-[26px]">
            {t('title')}
          </h1>
          <p className="text-md text-ink-2 mt-2 m-0 max-w-[460px] leading-snug">
            {t('description')}
          </p>
        </div>
        {/* Desktop: labelled button */}
        <div className="hidden sm:block">
          <Button variant="primary" size="lg" pill onClick={openAdd}>
            <PlusIcon size={18} />
            {t('addButton')}
          </Button>
        </div>
      </div>

      {/* Controls bar */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center justify-between w-full gap-2 m-3">
          <TreatmentTypeFilter value={filter} onChange={setFilter} counts={counts} />
          {/* Mobile: icon-only add button, sits next to the filter */}
          <div className="sm:hidden">
            <Button
              variant="primary"
              size="md"
              pill
              iconOnly
              onClick={openAdd}
              aria-label={t('addButton')}
            >
              <PlusIcon size={18} />
            </Button>
          </div>
        </div>
        <span className="text-sm text-ink-3 max-sm:hidden">
          {t('showing', { count: visibleRows.length, total: allTypes.length })}
        </span>
      </div>

      {/* List */}
      <div className="bg-surface border border-line rounded-xl shadow-sm py-4 px-2.5">
        {isLoading ? (
          <div className="py-14 text-center text-ink-3 text-sm">{t('loading')}</div>
        ) : isError ? (
          <div className="py-14 text-center text-terra text-sm">{t('loadError')}</div>
        ) : visibleRows.length === 0 ? (
          <TreatmentTypeEmptyState onAdd={openAdd} />
        ) : (
          <>
            <TreatmentTypeListHeader />
            <div>
              {visibleRows.map((tt, i) => (
                <div key={tt.id}>
                  {i > 0 && <div className="h-px bg-line mx-2.5" />}
                  <TreatmentTypeRow
                    treatmentType={tt}
                    onEdit={openEdit}
                    onToggleStatus={handleToggleStatus}
                    isTogglingStatus={toggleStatus.isPending}
                  />
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Modal */}
      {modal &&
        (modal.mode === 'edit' ? (
          <TreatmentTypeModal mode="edit" initial={modal.initial} onClose={closeModal} />
        ) : (
          <TreatmentTypeModal mode="add" onClose={closeModal} />
        ))}
    </div>
  );
}
