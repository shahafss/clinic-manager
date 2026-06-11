'use client';

import { useTranslations } from 'next-intl';

import { SectionHead } from './SectionHead';
import { Avatar } from '../atoms/Avatar';
import { ComingSoonOverlay } from './ComingSoonOverlay';
import { PLACEHOLDER_BIRTHDAYS } from '../placeholderData';

export function BirthdaysTile(): JSX.Element {
  const t = useTranslations('dashboard');

  return (
    <section
      className="cm-rise relative bg-surface rounded-lg p-7 shadow-sm flex flex-col gap-4"
      aria-label={t('birthdays.title')}
    >
      <ComingSoonOverlay />

      <SectionHead titleKey="birthdays.title" subKey="birthdays.sub" icon="cake" />

      <ul className="list-none m-0 p-0 flex flex-col gap-1">
        {PLACEHOLDER_BIRTHDAYS.map((b) => (
          <li
            key={b.id}
            className="flex items-center gap-[11px] py-[7px] px-2 rounded-sm transition-colors duration-[180ms] ease hover:bg-surface-2"
          >
            <Avatar initials={b.initials} color="var(--gold)" size={34} />
            <div className="flex-1 min-w-0 flex flex-col">
              <span className="text-[13.5px] font-bold text-ink whitespace-nowrap overflow-hidden text-ellipsis">
                {b.name}
              </span>
              <span className="text-[11.5px] text-ink-3">
                {b.date} · {t('birthdays.turning', { age: b.turning })}
              </span>
            </div>
            <span className="text-[10.5px] font-bold text-gold bg-gold-soft py-[3px] px-[9px] rounded-pill whitespace-nowrap flex-shrink-0">
              {b.rel}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
