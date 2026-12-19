import { useTranslations } from 'next-intl';

import { Panel } from '@/components/ui/Panel/Panel';
import { Skeleton } from '@/components/ui/Skeleton/Skeleton';

import type { JSX } from 'react';

const ROWS = ['w-[34%]', 'w-[26%]', 'w-[40%]'] as const;

/** Three placeholder rows while the treatment types load. */
export function TreatmentTypeListSkeleton(): JSX.Element {
  const t = useTranslations('treatmentTypes.page');

  return (
    <Panel
      data-testid="treatment-types-skeleton"
      aria-busy="true"
      className="grid gap-[16px] p-[18px]"
    >
      <span className="sr-only">{t('loading')}</span>
      {ROWS.map((width) => (
        <div key={width} className="flex items-center gap-[12px]">
          <Skeleton shape="square" className="h-[36px] w-[36px] shrink-0" />
          <Skeleton className={`h-[16px] ${width}`} />
          <Skeleton className="ms-auto h-[16px] w-[18%]" />
        </div>
      ))}
    </Panel>
  );
}
