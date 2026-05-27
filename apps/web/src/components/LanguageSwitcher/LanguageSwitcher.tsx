'use client';

import { useCallback } from 'react';

import { LOCALE_LABELS, SUPPORTED_LOCALES, type Locale } from '@clinic/shared';
import { usePathname, useRouter } from '@/i18n/routing';

import styles from './LanguageSwitcher.module.css';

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
      className={styles.root}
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
            className={`${styles.chip} ${active ? styles.chipActive : ''}`}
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
