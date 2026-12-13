import { useTranslations } from 'next-intl';
import type { JSX } from 'react';

import { Skeleton } from '@/components/ui/Skeleton/Skeleton';

const ROWS = [
  { name: 'w-[38%]', side: 'w-[22%]' },
  { name: 'w-[30%]', side: 'w-[22%]' },
  { name: 'w-[44%]', side: 'w-[22%]' },
] as const;

/** Three placeholder rows shown while the patient list loads. */
export function PatientListSkeleton(): JSX.Element {
  const t = useTranslations('patients.list');

  return (
    <div className="grid gap-[16px] px-[18px] py-[20px]">
      <span className="sr-only">{t('loading')}</span>
      {ROWS.map((row, index) => (
        <div key={index} className="flex items-center gap-[12px]">
          <Skeleton shape="square" className="h-[36px] w-[36px] shrink-0" />
          <Skeleton className={`h-[16px] ${row.name}`} />
          <div className={`ms-auto ${row.side}`}>
            <Skeleton className="h-[16px] w-full" />
          </div>
        </div>
      ))}
    </div>
  );
}
