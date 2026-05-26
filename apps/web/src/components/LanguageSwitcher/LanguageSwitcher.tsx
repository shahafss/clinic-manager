'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

import { LOCALE_LABELS, SUPPORTED_LOCALES, type Locale } from '@clinic/shared';
import { usePathname, useRouter } from '@/i18n/routing';

import styles from './LanguageSwitcher.module.css';

interface LanguageSwitcherProps {
  currentLocale: Locale;
  label: string;
}

export function LanguageSwitcher({ currentLocale, label }: LanguageSwitcherProps): JSX.Element {
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);

  const close = useCallback(() => {
    setOpen(false);
    setActiveIndex(-1);
  }, []);

  const switchLocale = useCallback(
    (locale: Locale) => {
      close();
      router.replace(pathname, { locale });
    },
    [close, router, pathname],
  );

  useEffect(() => {
    if (!open) return;

    function handleKeyDown(e: KeyboardEvent): void {
      if (e.key === 'Escape') {
        close();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((i) => Math.min(i + 1, SUPPORTED_LOCALES.length - 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((i) => Math.max(i - 1, 0));
      } else if (e.key === 'Enter' && activeIndex >= 0) {
        const locale = SUPPORTED_LOCALES[activeIndex];
        if (locale) switchLocale(locale);
      }
    }

    function handleClick(e: MouseEvent): void {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        close();
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClick);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClick);
    };
  }, [open, activeIndex, close, switchLocale]);

  return (
    <div className={styles.root} ref={containerRef} data-cy="language-switcher">
      <button
        type="button"
        className={styles.trigger}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={label}
        onClick={() => setOpen((prev) => !prev)}
      >
        {LOCALE_LABELS[currentLocale]}
        <span className={styles.chevron} aria-hidden="true">
          ▾
        </span>
      </button>

      {open && (
        <ul role="listbox" className={styles.listbox} aria-label={label}>
          {SUPPORTED_LOCALES.map((locale, index) => (
            <li
              key={locale}
              role="option"
              aria-selected={locale === currentLocale}
              className={`${styles.option} ${index === activeIndex ? styles.optionActive : ''}`}
              data-cy={`language-switcher-option-${locale}`}
              onClick={() => switchLocale(locale)}
            >
              {LOCALE_LABELS[locale]}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
