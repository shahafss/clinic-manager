'use client';

import { Fragment, useCallback, type JSX } from 'react';

import clsx from 'clsx';
import { LOCALE_LABELS, SUPPORTED_LOCALES, type Locale } from '@clinic/shared';
import { usePathname, useRouter } from '@/i18n/routing';

type LanguageSwitcherTone = 'default' | 'marketing' | 'onPlum';

interface LanguageSwitcherProps {
  readonly currentLocale: Locale;
  readonly label: string;
  /** `default` = signed-in header (Plum & Crimson); `marketing`/`onPlum` = Plum & Crimson. */
  readonly tone?: LanguageSwitcherTone;
  /** Root `data-testid`/`data-cy`; chips are `${testId}-chip-${locale}`. */
  readonly testId?: string;
}

const GROUP_CLASSES: Readonly<Record<LanguageSwitcherTone, string>> = {
  default: 'inline-flex items-center gap-[2px] rounded-pc-md bg-pc-fill p-[3px] font-pc',
  marketing: 'inline-flex items-center rounded-full p-[3px] gap-[2px] font-pc',
  onPlum: 'inline-flex items-center gap-[14px] font-pc text-[15.5px]',
};

const CHIP_BASE_CLASSES: Readonly<Record<LanguageSwitcherTone, string>> = {
  default:
    'border-0 font-pc text-[13px] leading-none py-[7px] px-[12px] rounded-pc-sm cursor-pointer transition-colors duration-150 active:bg-pc-fill-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-pc-teal focus-visible:outline-offset-[3px]',
  marketing:
    'border-0 text-[14px] leading-none py-[8px] px-[10px] rounded-full cursor-pointer transition-colors duration-[220ms] focus-visible:outline focus-visible:outline-2 focus-visible:outline-pc-teal focus-visible:outline-offset-[3px]',
  onPlum:
    'border-0 bg-transparent p-0 text-[15.5px] leading-none cursor-pointer hover:underline hover:underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2',
};

const CHIP_ACTIVE_CLASSES: Readonly<Record<LanguageSwitcherTone, string>> = {
  default: 'bg-white text-pc-plum font-medium shadow-pc-chip',
  marketing: 'bg-pc-teal-soft text-pc-teal-ink font-semibold',
  onPlum: 'text-white font-semibold',
};

const CHIP_INACTIVE_CLASSES: Readonly<Record<LanguageSwitcherTone, string>> = {
  default: 'bg-transparent text-pc-quiet font-normal hover:text-pc-plum',
  marketing: 'bg-transparent text-pc-teal-ink font-normal hover:bg-pc-ice',
  onPlum: 'text-pc-footer-muted font-normal',
};

/**
 * Chip-pair language switcher (M7.5 design — replaced the M7 dropdown).
 * Locale-switching logic (next-intl `useRouter` + `usePathname` +
 * `router.replace`) is unchanged. The component API and the
 * `[data-cy="language-switcher"]` test-id root are preserved; the
 * dropdown's per-option `[data-cy="language-switcher-option-<locale>"]`
 * selector becomes `[data-cy="language-switcher-chip-<locale>"]` —
 * `language-switch.cy.ts` is retargeted in T237.
 */
export function LanguageSwitcher({
  currentLocale,
  label,
  tone = 'default',
  testId = 'language-switcher',
}: LanguageSwitcherProps): JSX.Element {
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
      className={GROUP_CLASSES[tone]}
      role="group"
      aria-label={label}
      data-cy={testId}
      data-testid={testId}
    >
      {SUPPORTED_LOCALES.map((locale, index) => {
        const active = locale === currentLocale;
        return (
          <Fragment key={locale}>
            {tone === 'onPlum' && index > 0 ? (
              <span aria-hidden="true" className="text-pc-footer-muted">
                |
              </span>
            ) : null}
            <button
              type="button"
              className={clsx(
                CHIP_BASE_CLASSES[tone],
                active ? CHIP_ACTIVE_CLASSES[tone] : CHIP_INACTIVE_CLASSES[tone],
              )}
              aria-pressed={active}
              data-cy={`${testId}-chip-${locale}`}
              onClick={() => switchLocale(locale)}
            >
              {LOCALE_LABELS[locale]}
            </button>
          </Fragment>
        );
      })}
    </div>
  );
}
