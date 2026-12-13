'use client';
import { useTranslations } from 'next-intl';
import { useSearchParams } from 'next/navigation';

import { ButtonLink } from '@/components/ui/ButtonLink/ButtonLink';
import { Icon } from '@/components/ui/Icon/Icon';
import { InlineMessage } from '@/components/ui/InlineMessage/InlineMessage';
import { Panel } from '@/components/ui/Panel/Panel';
import { usePatientList } from '@/features/patients/api/usePatients';
import { PatientListEmpty } from '@/features/patients/components/PatientListEmpty/PatientListEmpty';
import { PatientListSkeleton } from '@/features/patients/components/PatientListSkeleton/PatientListSkeleton';
import { PatientSearch } from '@/features/patients/components/PatientSearch/PatientSearch';
import { PatientTable } from '@/features/patients/components/PatientTable/PatientTable';
// usePathname comes from next-intl: it returns the path without the locale
// prefix, which next-intl's router adds back (next/navigation's would double it).
import { usePathname, useRouter } from '@/i18n/routing';

import type { JSX } from 'react';

const PAGE_SIZE = 20;

export function PatientsPageClient(): JSX.Element {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const t = useTranslations('patients.list');
  const q = searchParams.get('q') ?? '';
  const page = Math.max(1, Number(searchParams.get('page') ?? '1'));

  const { data, isPending, isError, isPlaceholderData } = usePatientList({
    q,
    page,
    pageSize: PAGE_SIZE,
  });

  function goToPage(next: number): void {
    const params = new URLSearchParams(searchParams.toString());
    params.set('page', String(next));
    router.replace(`${pathname}?${params.toString()}`);
  }

  function renderBody(): JSX.Element {
    if (isPending) return <PatientListSkeleton />;
    if (isError)
      return (
        <InlineMessage kind="error" className="m-[16px]">
          {t('loadingError')}
        </InlineMessage>
      );
    if (data.total === 0 && !q && !isPlaceholderData) return <PatientListEmpty />;
    if (data.items.length === 0) {
      return (
        <p className="m-0 px-[18px] py-[34px] text-center text-[14.5px] text-pc-quiet">
          {t('empty')}
        </p>
      );
    }
    return <PatientTable data={data} page={page} onPageChange={goToPage} />;
  }

  return (
    <main className="pc-ui min-h-[var(--page-height)] bg-pc-ground px-[16px] pb-[28px] pt-[18px] font-pc min-[641px]:px-[24px] min-[641px]:pb-[56px] min-[641px]:pt-[28px] min-[1024px]:px-[40px]">
      <div className="mx-auto max-w-[1120px]">
        <div className="mb-[20px] flex flex-wrap items-center gap-[14px]">
          <div className="me-auto min-w-0">
            <h1 className="m-0 text-[26px] font-bold leading-[1.2] text-pc-plum max-[640px]:text-[22px]">
              {t('title')}
            </h1>
            {data && !isPlaceholderData ? (
              <p
                className="m-0 mt-[4px] text-[14.5px] text-pc-quiet max-[640px]:text-[14px]"
                data-cy="patient-list-count"
              >
                {t('count', { count: data.total })}
              </p>
            ) : null}
          </div>
          <div className="max-[640px]:order-last max-[640px]:w-full">
            <PatientSearch />
          </div>
          <ButtonLink href="/patients/new" data-cy="new-patient">
            <Icon name="plus" size={18} />
            {t('add')}
          </ButtonLink>
        </div>
        <Panel aria-busy={isPending} className="overflow-hidden">
          {renderBody()}
        </Panel>
      </div>
    </main>
  );
}
