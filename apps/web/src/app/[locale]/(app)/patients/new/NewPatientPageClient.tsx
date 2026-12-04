'use client';
import { useTranslations } from 'next-intl';

import { PatientForm } from '@/features/patients/components/PatientForm/PatientForm';
import { Link } from '@/i18n/routing';

import type { JSX } from 'react';

export function NewPatientPageClient(): JSX.Element {
  const t = useTranslations('patients.form');

  return (
    <main className="flex flex-col gap-4 max-w-[48rem] mx-auto p-6">
      <Link href="/patients" className="text-sm font-medium text-terra hover:underline">
        {t('back')}
      </Link>
      <PatientForm mode="create" />
    </main>
  );
}
