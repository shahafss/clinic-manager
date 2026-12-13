'use client';
import type { schemas } from '@clinic/shared';
import { patientAvatarTint } from '@clinic/utils/patient';
import { useTranslations } from 'next-intl';

import { InitialsAvatar } from '@/components/ui/Avatar/InitialsAvatar';
import { Button } from '@/components/ui/Button/Button';
import { Icon } from '@/components/ui/Icon/Icon';
import { Link } from '@/i18n/routing';

import type { JSX } from 'react';

interface PatientTableProps {
  readonly data: schemas.PatientListResponse;
  readonly page: number;
  readonly onPageChange: (page: number) => void;
}

const ROW_GRID =
  'grid grid-cols-[36px_minmax(0,2fr)_minmax(0,1.3fr)_minmax(0,2fr)_16px] items-center gap-x-[12px] max-[640px]:grid-cols-[36px_minmax(0,1fr)_16px]';

/** Paginated patient directory listing: header row, one link row per patient, paging. */
export function PatientTable({ data, page, onPageChange }: PatientTableProps): JSX.Element {
  const t = useTranslations('patients.list');
  const totalPages = Math.max(1, Math.ceil(data.total / data.pageSize));

  return (
    <div className="font-pc">
      <div
        className={`${ROW_GRID} border-0 border-b border-solid border-pc-hair px-[18px] py-[11px] text-[13px] font-medium text-pc-quiet max-[640px]:hidden`}
        aria-hidden="true"
      >
        <span className="col-start-2">{t('columns.name')}</span>
        <span>{t('columns.phone')}</span>
        <span>{t('columns.email')}</span>
      </div>
      <ul className="m-0 list-none p-0">
        {data.items.map((patient) => (
          <li
            key={patient.id}
            className="border-0 border-b border-solid border-pc-hair last:border-b-0"
          >
            <Link
              href={`/patients/${patient.id}`}
              className={`${ROW_GRID} px-[18px] py-[12px] text-[14.5px] text-pc-body no-underline transition-colors duration-150 hover:bg-pc-ground active:bg-pc-fill focus-visible:outline-offset-[-2px] motion-reduce:transition-none max-[640px]:px-[14px]`}
              data-cy="patient-row"
            >
              <InitialsAvatar
                name={patient.fullName}
                tint={patientAvatarTint(patient.id)}
                size="md"
                className="max-[640px]:col-start-1 max-[640px]:row-span-2 max-[640px]:row-start-1"
              />
              <span
                className="min-w-0 truncate font-medium text-pc-plum max-[640px]:col-start-2 max-[640px]:row-start-1"
                title={patient.fullName}
              >
                {patient.fullName}
              </span>
              <span className="min-w-0 truncate max-[640px]:col-start-2 max-[640px]:row-start-2 max-[640px]:text-[13.5px] max-[640px]:text-pc-quiet">
                <bdi dir="ltr">{patient.phoneE164}</bdi>
              </span>
              <span className="min-w-0 truncate text-pc-quiet max-[640px]:hidden">
                <bdi dir="ltr" title={patient.email ?? undefined}>
                  {patient.email ?? '—'}
                </bdi>
              </span>
              <span className="flex text-pc-quiet max-[640px]:col-start-3 max-[640px]:row-span-2 max-[640px]:row-start-1">
                <Icon name="left" size={16} className="hidden rtl:block" />
                <Icon name="right" size={16} className="hidden ltr:block" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-[16px] border-0 border-t border-solid border-pc-hair px-[18px] py-[12px] text-[14px]">
          <Button variant="secondary" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>
            {t('pagination.previous')}
          </Button>
          <span className="tabular-nums text-pc-quiet">
            {page} / {totalPages}
          </span>
          <Button
            variant="secondary"
            disabled={page >= totalPages}
            onClick={() => onPageChange(page + 1)}
          >
            {t('pagination.next')}
          </Button>
        </div>
      )}
    </div>
  );
}
