'use client';
import { useTranslations } from 'next-intl';

import { PatientSearch } from '@/features/patients/components/PatientSearch/PatientSearch';
import { PatientTable } from '@/features/patients/components/PatientTable/PatientTable';
import { Link } from '@/i18n/routing';

import type { JSX } from 'react';

export function PatientsPageClient(): JSX.Element {
  const t = useTranslations('patients.list');

  return (
    <main className="max-w-[64rem] mx-auto p-6">
      <header className="flex items-center justify-between gap-4">
        <h1 className="m-0 text-2xl font-bold text-ink">{t('title')}</h1>
        <Link
          href="/patients/new"
          className="py-2 px-4 text-sm font-semibold text-surface bg-terra rounded-md transition-[background-color] duration-fast hover:bg-terra-700"
          data-cy="new-patient"
        >
          {t('add')}
        </Link>
      </header>
      <PatientSearch />
      <PatientTable />
    </main>
  );
}
