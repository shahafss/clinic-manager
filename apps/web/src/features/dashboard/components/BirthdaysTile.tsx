'use client';

import { useTranslations } from 'next-intl';

import { SectionHead } from './SectionHead';
import { Avatar } from '../atoms/Avatar';
import { ComingSoonOverlay } from './ComingSoonOverlay';
import { PLACEHOLDER_BIRTHDAYS } from '../placeholderData';
import styles from './BirthdaysTile.module.css';

/**
 * Gap tile: upcoming patient birthdays. Illustrative placeholder data behind a
 * "Coming Soon" overlay until the M8.1 endpoint exists (FR-110, D1).
 */
export function BirthdaysTile(): JSX.Element {
  const t = useTranslations('dashboard');

  return (
    <section className={`${styles.tile} cm-rise`} aria-label={t('birthdays.title')}>
      <ComingSoonOverlay />

      <SectionHead titleKey="birthdays.title" subKey="birthdays.sub" icon="cake" />

      <ul className={styles.list}>
        {PLACEHOLDER_BIRTHDAYS.map((b) => (
          <li key={b.id} className={styles.row}>
            <Avatar initials={b.initials} color="var(--gold)" size={34} />
            <div className={styles.info}>
              <span className={styles.name}>{b.name}</span>
              <span className={styles.meta}>
                {b.date} · {t('birthdays.turning', { age: b.turning })}
              </span>
            </div>
            <span className={styles.badge}>{b.rel}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
