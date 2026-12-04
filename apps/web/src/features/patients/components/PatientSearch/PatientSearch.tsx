'use client';

import { useTranslations } from 'next-intl';
import { useSearchParams } from 'next/navigation';
import type { ChangeEvent, JSX } from 'react';

// usePathname comes from next-intl: it returns the path without the locale
// prefix, which next-intl's router adds back (next/navigation's would double it).
import { usePathname, useRouter } from '@/i18n/routing';

/** Search box for the patient directory — keeps the query term in the URL. */
export function PatientSearch(): JSX.Element {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const t = useTranslations('patients.list');

  function handleChange(event: ChangeEvent<HTMLInputElement>): void {
    const params = new URLSearchParams(searchParams.toString());
    const value = event.target.value.trim();
    if (value) {
      params.set('q', value);
    } else {
      params.delete('q');
    }
    params.delete('page');
    const next = params.toString();
    router.replace(next ? `${pathname}?${next}` : pathname);
  }

  return (
    <div className="my-4">
      <input
        type="search"
        className="w-full py-3 px-4 text-base text-ink bg-surface border border-line rounded-md transition-colors duration-fast focus:outline-none focus:border-terra"
        placeholder={t('searchPlaceholder')}
        aria-label={t('searchPlaceholder')}
        data-cy="patient-search"
        defaultValue={searchParams.get('q') ?? ''}
        onChange={handleChange}
      />
    </div>
  );
}
