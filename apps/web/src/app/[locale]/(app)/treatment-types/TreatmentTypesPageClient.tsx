'use client';

import { type schemas } from '@clinic/shared';
import {
  treatmentTypeCounts,
  visibleTreatmentTypes,
  type TreatmentTypeFilter,
} from '@clinic/utils/treatment-type';
import { useTranslations } from 'next-intl';
import { useEffect, useRef, useState, type JSX } from 'react';

import { useToast } from '@/components/Toast/ToastProvider';
import { Button } from '@/components/ui/Button/Button';
import { Icon } from '@/components/ui/Icon/Icon';
import { InlineMessage } from '@/components/ui/InlineMessage/InlineMessage';
import { Panel } from '@/components/ui/Panel/Panel';
import { SegmentedControl } from '@/components/ui/SegmentedControl/SegmentedControl';
import {
  useTreatmentTypeList,
  useToggleTreatmentTypeStatus,
} from '@/features/calendar/api/useTreatmentTypes';
import { DASHBOARD_PAGE_CLASSES } from '@/features/dashboard/dashboardGridClasses';
import { TreatmentTypeDialog } from '@/features/treatment-types/components/TreatmentTypeDialog/TreatmentTypeDialog';
import { TreatmentTypeEmptyState } from '@/features/treatment-types/components/TreatmentTypeEmptyState/TreatmentTypeEmptyState';
import { TreatmentTypeListSkeleton } from '@/features/treatment-types/components/TreatmentTypeListSkeleton/TreatmentTypeListSkeleton';
import { TreatmentTypeMobileRow } from '@/features/treatment-types/components/TreatmentTypeMobileRow/TreatmentTypeMobileRow';
import { TreatmentTypeTable } from '@/features/treatment-types/components/TreatmentTypeTable/TreatmentTypeTable';
import { focusIsLost } from '@/features/appointments/lib/focusAppointmentBlock';
import { useDialogFocusReturn } from '@/features/treatment-types/hooks/useDialogFocusReturn';
import { useIsMobile } from '@/lib/useIsMobile';

/** The filter buttons are 36px high and share the width on phones. */
const OPTION_CLASSES =
  'max-[640px]:!h-[36px] max-[640px]:flex-1 hover:!text-pc-plum active:!text-pc-plum';

type DialogState =
  | { readonly kind: 'closed' }
  | { readonly kind: 'add' }
  | { readonly kind: 'edit'; readonly type: schemas.TreatmentTypeResponse };

export function TreatmentTypesPageClient(): JSX.Element {
  const t = useTranslations('treatmentTypes');
  const { addToast } = useToast();
  const isMobile = useIsMobile();
  const [filter, setFilter] = useState<TreatmentTypeFilter>('all');
  const [dialog, setDialog] = useState<DialogState>({ kind: 'closed' });

  const { data: allTypes = [], isLoading, isError } = useTreatmentTypeList(true);
  const toggleStatus = useToggleTreatmentTypeStatus();
  const filterRef = useRef<HTMLDivElement>(null);
  const addButtonRef = useRef<HTMLButtonElement>(null);
  // The change in flight, kept only while a control has focus (Safari does not focus clicked buttons).
  const pendingToggleRef = useRef<{ id: string; isActive: boolean } | null>(null);

  // The changed row may leave a filtered list and take focus with it: move it to the filter.
  useEffect(() => {
    const pending = pendingToggleRef.current;
    if (pending === null) return;
    if (!isError) {
      const changed = allTypes.find((type) => type.id === pending.id);
      if (changed?.isActive !== pending.isActive) return;
    }
    pendingToggleRef.current = null;
    if (focusIsLost()) {
      filterRef.current?.querySelector<HTMLElement>('[aria-pressed="true"]')?.focus();
    }
  }, [allTypes, isError]);

  const counts = treatmentTypeCounts(allTypes);
  // No numbers while loading or after a failed load.
  const countOf = (count: number): number | undefined => (isLoading || isError ? undefined : count);
  const visibleTypes = visibleTreatmentTypes(allTypes, filter);

  // Focus after the dialog closes: the clicked button, or the heading's add button when it is gone.
  const { rememberOpener, endWatch } = useDialogFocusReturn(
    dialog.kind !== 'closed',
    `${visibleTypes.length > 0}|${isError}`,
    addButtonRef,
  );

  const openAdd = (opener: HTMLElement): void => {
    rememberOpener(opener);
    setDialog({ kind: 'add' });
  };
  const openEdit = (type: schemas.TreatmentTypeResponse, opener: HTMLElement): void => {
    rememberOpener(opener);
    setDialog({ kind: 'edit', type });
  };
  const closeDialog = (): void => setDialog({ kind: 'closed' });

  const handleToggle = (type: schemas.TreatmentTypeResponse, next: boolean): void => {
    endWatch();
    pendingToggleRef.current = focusIsLost() ? null : { id: type.id, isActive: next };
    toggleStatus.mutate(
      { id: type.id, isActive: next },
      {
        onError: () => {
          pendingToggleRef.current = null;
          addToast(t('row.toggleFailed'), 'error');
        },
      },
    );
  };

  const renderList = (): JSX.Element => {
    if (isLoading) return <TreatmentTypeListSkeleton />;
    if (isError) {
      return (
        <InlineMessage kind="error" data-testid="treatment-types-error">
          {t('page.loadError')}
        </InlineMessage>
      );
    }
    if (visibleTypes.length === 0) return <TreatmentTypeEmptyState onAdd={openAdd} />;
    if (isMobile) {
      return (
        <Panel className="overflow-hidden">
          <ul className="m-0 list-none p-0">
            {visibleTypes.map((type) => (
              <TreatmentTypeMobileRow
                key={type.id}
                type={type}
                isToggling={toggleStatus.isPending}
                onToggle={handleToggle}
                onEdit={openEdit}
              />
            ))}
          </ul>
        </Panel>
      );
    }
    return (
      <TreatmentTypeTable
        types={visibleTypes}
        isToggling={toggleStatus.isPending}
        onToggle={handleToggle}
        onEdit={openEdit}
      />
    );
  };

  return (
    <main className={DASHBOARD_PAGE_CLASSES}>
      <div className="mx-auto w-full max-w-[1120px]">
        <div className="mb-[20px] flex items-center gap-[14px] max-[640px]:flex-col max-[640px]:items-stretch">
          <div className="min-w-0">
            <h1 className="m-0 text-[26px] font-bold text-pc-plum max-[640px]:text-[22px]">
              {t('page.title')}
            </h1>
            <p className="m-0 mt-[4px] text-[14.5px] text-pc-quiet max-[640px]:hidden">
              {t('page.description')}
            </p>
            <p className="m-0 mt-[4px] hidden text-[14.5px] text-pc-quiet max-[640px]:block">
              {t('page.descriptionShort')}
            </p>
          </div>
          <Button
            ref={addButtonRef}
            variant="primary"
            data-testid="treatment-types-add"
            className="ms-auto max-[640px]:ms-0 max-[640px]:w-full"
            onClick={(event) => openAdd(event.currentTarget)}
          >
            <Icon name="plus" size={16} />
            {t('page.addButton')}
          </Button>
        </div>
        <div ref={filterRef} className="mb-[16px]">
          <SegmentedControl
            label={t('filter.label')}
            value={filter}
            onChange={(next) => {
              endWatch();
              setFilter(next);
            }}
            groupProps={{
              'data-testid': 'treatment-types-filter',
              className: '!bg-pc-fill-2 max-[640px]:flex max-[640px]:w-full',
            }}
            options={[
              {
                value: 'all',
                label: t('filter.all'),
                count: countOf(counts.all),
                className: OPTION_CLASSES,
                dataAttrs: { 'data-filter': 'all' },
              },
              {
                value: 'active',
                label: t('filter.active'),
                count: countOf(counts.active),
                className: OPTION_CLASSES,
                dataAttrs: { 'data-filter': 'active' },
              },
              {
                value: 'inactive',
                label: t('filter.inactive'),
                count: countOf(counts.inactive),
                className: OPTION_CLASSES,
                dataAttrs: { 'data-filter': 'inactive' },
              },
            ]}
          />
        </div>
        {renderList()}
      </div>
      {dialog.kind === 'add' ? <TreatmentTypeDialog mode="add" onClose={closeDialog} /> : null}
      {dialog.kind === 'edit' ? (
        <TreatmentTypeDialog mode="edit" initial={dialog.type} onClose={closeDialog} />
      ) : null}
    </main>
  );
}
