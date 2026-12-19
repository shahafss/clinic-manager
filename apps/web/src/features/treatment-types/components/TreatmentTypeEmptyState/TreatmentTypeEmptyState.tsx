'use client';
import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/Button/Button';
import { Icon } from '@/components/ui/Icon/Icon';
import { Panel } from '@/components/ui/Panel/Panel';

import type { JSX } from 'react';

interface TreatmentTypeEmptyStateProps {
  onAdd: (opener: HTMLElement) => void;
}

export function TreatmentTypeEmptyState({ onAdd }: TreatmentTypeEmptyStateProps): JSX.Element {
  const t = useTranslations('treatmentTypes.emptyState');

  return (
    <Panel
      data-testid="treatment-types-empty"
      className="flex flex-col items-center px-[24px] py-[48px] text-center"
    >
      <span className="mb-[14px] flex h-[36px] w-[36px] items-center justify-center rounded-[9px] bg-pc-fill text-pc-quiet">
        <Icon name="leaf" size={20} />
      </span>
      <h2 className="m-0 text-[16px] font-semibold text-pc-plum">{t('title')}</h2>
      <p className="m-0 mb-[16px] mt-[4px] max-w-[320px] text-[14.5px] text-pc-quiet">
        {t('description')}
      </p>
      <Button variant="primary" onClick={(event) => onAdd(event.currentTarget)}>
        <Icon name="plus" size={16} />
        {t('addButton')}
      </Button>
    </Panel>
  );
}
