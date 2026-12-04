'use client';
import { useTranslations } from 'next-intl';
import { useSearchParams } from 'next/navigation';

import { usePatientList } from '@/features/patients/api/usePatients';
// usePathname comes from next-intl: it returns the path without the locale
// prefix, which next-intl's router adds back (next/navigation's would double it).
import { Link, usePathname, useRouter } from '@/i18n/routing';

import type { JSX } from 'react';

const PAGE_SIZE = 20;

const GRID_COLS = 'grid grid-cols-[2fr_1.5fr_2fr] gap-4 py-3 px-4';

/** Paginated patient directory listing — driven by the `q`/`page` URL params. */
export function PatientTable(): JSX.Element {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const t = useTranslations('patients.list');
  const q = searchParams.get('q') ?? '';
  const page = Math.max(1, Number(searchParams.get('page') ?? '1'));

  const { data, isPending, isError } = usePatientList({ q, page, pageSize: PAGE_SIZE });

  function goToPage(next: number): void {
    const params = new URLSearchParams(searchParams.toString());
    params.set('page', String(next));
    router.replace(`${pathname}?${params.toString()}`);
  }

  if (isPending) return <p className="p-6 text-center text-ink-2">{t('loading')}</p>;
  if (isError) return <p className="p-6 text-center text-ink-2">{t('loadingError')}</p>;
  if (data.items.length === 0) return <p className="p-6 text-center text-ink-2">{t('empty')}</p>;

  const totalPages = Math.max(1, Math.ceil(data.total / data.pageSize));

  return (
    <div className="flex flex-col gap-3">
      <div
        className={`${GRID_COLS} text-sm font-semibold text-ink-2 uppercase tracking-wide`}
        aria-hidden="true"
      >
        <span>{t('columns.name')}</span>
        <span>{t('columns.phone')}</span>
        <span>{t('columns.email')}</span>
      </div>
      <ul className="list-none m-0 p-0 flex flex-col gap-2">
        {data.items.map((patient) => (
          <li key={patient.id}>
            <Link
              href={`/patients/${patient.id}`}
              className={`${GRID_COLS} items-center bg-surface border border-line rounded-md text-ink transition-colors duration-fast hover:bg-surface-3`}
              data-cy="patient-row"
            >
              <span className="font-semibold">{patient.fullName}</span>
              <span className="text-ink-2 text-sm">{patient.phoneE164}</span>
              <span className="text-ink-2 text-sm">{patient.email ?? '—'}</span>
            </Link>
          </li>
        ))}
      </ul>
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-4 py-3 text-sm">
          <button
            type="button"
            className="py-2 px-4 text-ink bg-transparent border border-line rounded-md cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={page <= 1}
            onClick={() => goToPage(page - 1)}
          >
            {t('pagination.previous')}
          </button>
          <span className="text-ink-2 text-sm">
            {page} / {totalPages}
          </span>
          <button
            type="button"
            className="py-2 px-4 text-ink bg-transparent border border-line rounded-md cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={page >= totalPages}
            onClick={() => goToPage(page + 1)}
          >
            {t('pagination.next')}
          </button>
        </div>
      )}
    </div>
  );
}
