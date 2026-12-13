import { useTranslations } from 'next-intl';
import type { JSX } from 'react';

import { ButtonLink } from '@/components/ui/ButtonLink/ButtonLink';
import { Icon } from '@/components/ui/Icon/Icon';

/** Shown when the clinic has no patients at all. */
export function PatientListEmpty(): JSX.Element {
  const t = useTranslations('patients.list');

  return (
    <div
      className="grid justify-items-center gap-[10px] px-[18px] py-[34px] text-center font-pc"
      data-cy="patient-list-empty"
    >
      <h2 className="m-0 flex items-center gap-[8px] text-[16px] font-semibold leading-[1.3] text-pc-plum">
        <Icon name="people" size={20} />
        {t('emptyTitle')}
      </h2>
      <p className="m-0 text-[14.5px] text-pc-quiet">{t('emptyBody')}</p>
      <ButtonLink href="/patients/new">
        <Icon name="plus" size={18} />
        {t('add')}
      </ButtonLink>
    </div>
  );
}
