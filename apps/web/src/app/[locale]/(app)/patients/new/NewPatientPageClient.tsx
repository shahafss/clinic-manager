'use client';
import { useTranslations } from 'next-intl';

import { Breadcrumb } from '@/components/ui/Breadcrumb/Breadcrumb';
import { PatientForm } from '@/features/patients/components/PatientForm/PatientForm';
import { useKeyboardInset } from '@/lib/useKeyboardInset';

import type { JSX } from 'react';

export function NewPatientPageClient(): JSX.Element {
  const t = useTranslations('patients');
  useKeyboardInset();

  return (
    <main className="pc-ui min-h-[var(--page-height)] bg-pc-ground px-[16px] pb-[28px] pt-[18px] font-pc min-[641px]:px-[24px] min-[641px]:pb-[56px] min-[641px]:pt-[28px] min-[1024px]:px-[40px]">
      <div className="mx-auto max-w-[640px]">
        <div className="mb-[16px]">
          <Breadcrumb
            label={t('breadcrumb')}
            items={[{ label: t('list.title'), href: '/patients' }, { label: t('new.title') }]}
          />
        </div>
        <h1 className="m-0 mb-[20px] text-[26px] font-bold leading-[1.2] text-pc-plum max-[640px]:text-[22px]">
          {t('new.title')}
        </h1>
        <PatientForm />
      </div>
    </main>
  );
}
