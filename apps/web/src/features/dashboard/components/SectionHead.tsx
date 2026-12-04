'use client';
import { useTranslations } from 'next-intl';

import type { IconName } from '../atoms/Icon';
import { Icon } from '../atoms/Icon';

import type { JSX } from 'react';

interface SectionHeadProps {
  /** i18n key relative to the 'dashboard' namespace, e.g. 'agenda.title' */
  titleKey: string;
  /** Optional subtitle key */
  subKey?: string;
  icon: IconName;
  /** Optional trailing action button key */
  actionKey?: string;
  onAction?: () => void;
}

export function SectionHead({
  titleKey,
  subKey,
  icon,
  actionKey,
  onAction,
}: SectionHeadProps): JSX.Element {
  // Dynamic key access — keys are validated against message files at build time
  // for literal usages; string-variable access is intentional here.
  const t = useTranslations('dashboard') as unknown as (key: string) => string;

  return (
    <div className="flex items-center justify-between gap-3 mb-4">
      <div className="flex items-center gap-[10px] min-w-0">
        <span className="flex items-center justify-center w-8 h-8 rounded-sm bg-terra-soft text-terra flex-shrink-0">
          <Icon name={icon} size={18} stroke={1.8} aria-hidden />
        </span>
        <div className="min-w-0">
          <h2 className="cm-num text-md font-bold text-ink m-0 whitespace-nowrap overflow-hidden text-ellipsis">
            {t(titleKey)}
          </h2>
          {subKey && <p className="text-sm text-ink-3 mt-[2px] mb-0">{t(subKey)}</p>}
        </div>
      </div>

      {actionKey && onAction && (
        <button
          type="button"
          className="text-sm font-semibold text-terra bg-transparent border-none py-1 px-2 rounded-sm cursor-pointer flex-shrink-0 transition-colors duration-[150ms] ease-linear whitespace-nowrap hover:bg-terra-soft focus-visible:outline-2 focus-visible:outline focus-visible:outline-terra focus-visible:outline-offset-2"
          onClick={onAction}
        >
          {t(actionKey)}
        </button>
      )}
    </div>
  );
}
