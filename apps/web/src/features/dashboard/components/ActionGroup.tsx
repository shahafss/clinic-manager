'use client';
import { useTranslations } from 'next-intl';

import { Avatar } from '../atoms/Avatar';

import type { JSX } from 'react';

export interface ActionGroupItem {
  id: string;
  primary: string;
  meta: string;
  initials: string;
  ctaKey: string;
  onCta?: () => void;
}

interface ActionGroupProps {
  /** i18n key relative to the 'dashboard' namespace for the group label. */
  labelKey: string;
  /** CSS color token for the count badge accent. */
  tone: string;
  count: number;
  items: ActionGroupItem[];
}

export function ActionGroup({ labelKey, tone, count, items }: ActionGroupProps): JSX.Element {
  const t = useTranslations('dashboard') as unknown as (key: string) => string;

  const badgeStyle = {
    '--badge-color': tone,
    color: `color-mix(in srgb, ${tone} 80%, #3a2f25)`,
    background: `color-mix(in srgb, ${tone} 14%, white)`,
  } as React.CSSProperties & Record<string, string>;

  return (
    <div className="flex flex-col gap-2">
      {/* Labelled count header */}
      <div className="flex items-center gap-2">
        <span className="text-sm font-semibold text-ink-2 uppercase tracking-wide">
          {t(labelKey)}
        </span>
        <span className="text-sm font-bold py-px px-[7px] rounded-pill" style={badgeStyle}>
          {count}
        </span>
      </div>

      {/* Action rows */}
      {items.length === 0 ? (
        <p className="text-ink-3 text-sm mt-1 mb-0">—</p>
      ) : (
        <ul className="list-none m-0 p-0 flex flex-col gap-[6px]">
          {items.map((item) => (
            <li key={item.id} className="flex items-center gap-2">
              <Avatar initials={item.initials} size={32} />
              <div className="flex-1 min-w-0 flex flex-col">
                <span className="text-sm font-semibold text-ink overflow-hidden text-ellipsis whitespace-nowrap">
                  {item.primary}
                </span>
                <span className="text-xs text-ink-3 overflow-hidden text-ellipsis whitespace-nowrap">
                  {item.meta}
                </span>
              </div>
              <button
                type="button"
                className="text-sm font-semibold text-terra bg-terra-soft border-none rounded-sm py-1 px-[10px] cursor-pointer flex-shrink-0 transition-colors duration-[150ms] ease-linear hover:bg-[color-mix(in_srgb,var(--terra)_18%,white)] focus-visible:outline-2 focus-visible:outline focus-visible:outline-terra focus-visible:outline-offset-2"
                onClick={item.onCta}
              >
                {t(item.ctaKey)}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
