'use client';

import { useCallback } from 'react';

import clsx from 'clsx';
import { LOCALE_LABELS, SUPPORTED_LOCALES, type Locale } from '@clinic/shared';
import { usePathname, useRouter } from '@/i18n/routing';

interface LanguageSwitcherProps {
  readonly currentLocale: Locale;
  readonly label: string;
}

/**
 * Chip-pair language switcher (M7.5 design — replaced the M7 dropdown).
 * Locale-switching logic (next-intl `useRouter` + `usePathname` +
 * `router.replace`) is unchanged. The component API and the
 * `[data-cy="language-switcher"]` test-id root are preserved; the
 * dropdown's per-option `[data-cy="language-switcher-option-<locale>"]`
 * selector becomes `[data-cy="language-switcher-chip-<locale>"]` —
 * `language-switch.cy.ts` is retargeted in T237.
 */
export function LanguageSwitcher({ currentLocale, label }: LanguageSwitcherProps): JSX.Element {
  const router = useRouter();
  const pathname = usePathname();

  const switchLocale = useCallback(
    (locale: Locale) => {
      if (locale === currentLocale) return;
      router.replace(pathname, { locale });
    },
    [router, pathname, currentLocale],
  );

  return (
    <div
      className="inline-flex items-center bg-surface-3 rounded-pill p-[3px] gap-[2px]"
      role="group"
      aria-label={label}
      data-cy="language-switcher"
      data-testid="language-switcher"
    >
      {SUPPORTED_LOCALES.map((locale) => {
        const active = locale === currentLocale;
        return (
          <button
            key={locale}
            type="button"
            className={clsx(
              'border-0 text-xs leading-none font-medium py-[7px] px-3 rounded-pill cursor-pointer transition-all duration-base focus-visible:outline focus-visible:outline-2 focus-visible:outline-terra focus-visible:outline-offset-2',
              active ? 'bg-surface text-ink shadow-sm' : 'bg-transparent text-ink-2 hover:text-ink',
            )}
            aria-pressed={active}
            data-cy={`language-switcher-chip-${locale}`}
            onClick={() => switchLocale(locale)}
          >
            {LOCALE_LABELS[locale]}
          </button>
        );
      })}
    </div>
  );
}
