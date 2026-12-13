'use client';

import { useTranslations } from 'next-intl';
import { useSearchParams } from 'next/navigation';
import type { ChangeEvent, JSX } from 'react';

import { Icon } from '@/components/ui/Icon/Icon';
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
    <div className="flex h-[40px] w-[300px] max-[640px]:h-[44px] items-center gap-[8px] rounded-pc-md bg-pc-fill px-[12px] text-pc-quiet transition-colors duration-150 hover:bg-pc-fill-2 focus-within:bg-white focus-within:shadow-[inset_0_0_0_1.5px_var(--pc-teal)] focus-within:hover:bg-white motion-reduce:transition-none max-[640px]:w-full">
      <Icon name="search" size={18} />
      <input
        type="search"
        className="m-0 h-full min-w-0 flex-1 border-0 bg-transparent p-0 font-pc text-[16px] text-pc-body outline-none placeholder:text-pc-quiet focus-visible:!outline-none min-[641px]:text-[14px]"
        placeholder={t('searchPlaceholder')}
        aria-label={t('searchPlaceholder')}
        data-cy="patient-search"
        defaultValue={searchParams.get('q') ?? ''}
        onChange={handleChange}
      />
    </div>
  );
}
