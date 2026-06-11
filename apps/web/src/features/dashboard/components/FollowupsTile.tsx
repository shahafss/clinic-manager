'use client';

import { useTranslations } from 'next-intl';

import { SectionHead } from './SectionHead';
import { Avatar } from '../atoms/Avatar';
import { ComingSoonOverlay } from './ComingSoonOverlay';
import { PLACEHOLDER_FOLLOWUPS } from '../placeholderData';

export function FollowupsTile(): JSX.Element {
  const t = useTranslations('dashboard');

  return (
    <section
      className="cm-rise relative bg-surface rounded-lg p-7 shadow-sm flex flex-col gap-4"
      aria-label={t('followups.title')}
    >
      <ComingSoonOverlay />

      <SectionHead titleKey="followups.title" subKey="followups.sub" icon="refresh" />

      <ul className="list-none m-0 p-0 flex flex-col gap-1">
        {PLACEHOLDER_FOLLOWUPS.map((f) => (
          <li
            key={f.id}
            className="flex items-center gap-[11px] py-[7px] px-2 rounded-sm transition-colors duration-[180ms] ease hover:bg-surface-2"
          >
            <Avatar initials={f.initials} color="var(--mist)" size={34} />
            <div className="flex-1 min-w-0 flex flex-col">
              <span className="text-[13.5px] font-bold text-ink whitespace-nowrap overflow-hidden text-ellipsis">
                {f.name}
              </span>
              <span className="text-[11.5px] text-ink-3">{f.type}</span>
            </div>
            <span className="text-[12px] font-bold text-clay bg-[color-mix(in_srgb,var(--clay)_12%,white)] py-[3px] px-[10px] rounded-pill whitespace-nowrap flex-shrink-0">
              {f.gap}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
