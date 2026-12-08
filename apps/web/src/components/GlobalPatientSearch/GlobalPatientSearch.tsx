'use client';

import { schemas } from '@clinic/shared';
import { useQuery } from '@tanstack/react-query';
import clsx from 'clsx';
import { useTranslations } from 'next-intl';
import { useId, useRef, useState, type JSX } from 'react';

import { fetchWithAuth } from '@/lib/dashboard-api';
import { useDebouncedValue } from '@/lib/useDebouncedValue';
import { useRouter } from '@/i18n/routing';
import { Icon } from '@/components/ui/Icon/Icon';
import { GlobalPatientSearchResults } from '@/components/GlobalPatientSearchResults/GlobalPatientSearchResults';

export function GlobalPatientSearch(): JSX.Element {
  const t = useTranslations('header.search');
  const router = useRouter();
  const listboxId = useId();
  const inputRef = useRef<HTMLInputElement>(null);

  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const debouncedQuery = useDebouncedValue(query, 250);

  const { data } = useQuery({
    queryKey: ['patients', 'search', debouncedQuery],
    queryFn: () =>
      fetchWithAuth<schemas.PatientListResponse>(
        `/patients?q=${encodeURIComponent(debouncedQuery)}&pageSize=8`,
      ),
    enabled: debouncedQuery.length >= 2,
    staleTime: 30_000,
    select: (res) => res.items,
  });

  const results = data ?? [];
  const showListbox = open && debouncedQuery.length >= 2 && results.length > 0;

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>): void {
    if (!showListbox) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const selected = results[activeIndex];
      if (selected) {
        setOpen(false);
        setQuery('');
        router.push(`/patients/${selected.id}`);
      }
    } else if (e.key === 'Escape') {
      setOpen(false);
      setActiveIndex(-1);
    }
  }

  function handleSelect(id: string): void {
    setOpen(false);
    setQuery('');
    setActiveIndex(-1);
    router.push(`/patients/${id}`);
  }

  function handleBlur(): void {
    setTimeout(() => setOpen(false), 150);
  }

  return (
    <div className="relative min-w-[160px] flex-[0_1_230px]">
      <div
        className={clsx(
          'flex h-[40px] items-center gap-[8px] rounded-pc-md px-[12px] text-pc-quiet transition-colors duration-150',
          'focus-within:bg-white focus-within:shadow-[inset_0_0_0_1.5px_var(--pc-teal)]',
          open
            ? 'bg-white shadow-[inset_0_0_0_1.5px_var(--pc-teal)]'
            : 'bg-pc-fill hover:bg-pc-fill-2 focus-within:hover:bg-white',
        )}
      >
        <Icon name="search" size={18} />
        <input
          ref={inputRef}
          type="search"
          role="combobox"
          aria-expanded={showListbox}
          aria-haspopup="listbox"
          aria-controls={showListbox ? listboxId : undefined}
          aria-activedescendant={
            showListbox && activeIndex >= 0 ? `${listboxId}-option-${activeIndex}` : undefined
          }
          aria-label={t('ariaLabel')}
          placeholder={t('placeholder')}
          className="m-0 h-full min-w-0 flex-1 border-0 bg-transparent p-0 font-pc text-[14px] text-pc-body outline-none placeholder:text-pc-quiet focus-visible:!outline-none"
          value={query}
          data-testid="global-patient-search"
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
            setActiveIndex(-1);
          }}
          onFocus={() => setOpen(true)}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          autoComplete="off"
        />
      </div>
      {showListbox && (
        <GlobalPatientSearchResults
          results={results}
          activeIndex={activeIndex}
          listboxId={listboxId}
          onSelect={handleSelect}
        />
      )}
    </div>
  );
}
