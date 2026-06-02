'use client';

import { useTranslations } from 'next-intl';

import { SectionHead } from './SectionHead';
import { Avatar } from '../atoms/Avatar';
import { ComingSoonOverlay } from './ComingSoonOverlay';
import { PLACEHOLDER_FOLLOWUPS } from '../placeholderData';
import styles from './FollowupsTile.module.css';

/**
 * Gap tile: patients overdue for a follow-up. Illustrative placeholder data
 * behind a "Coming Soon" overlay until the M8.1 endpoint exists (FR-110, D1).
 */
export function FollowupsTile(): JSX.Element {
  const t = useTranslations('dashboard');

  return (
    <section className={`${styles.tile} cm-rise`} aria-label={t('followups.title')}>
      <ComingSoonOverlay />

      <SectionHead titleKey="followups.title" subKey="followups.sub" icon="refresh" />

      <ul className={styles.list}>
        {PLACEHOLDER_FOLLOWUPS.map((f) => (
          <li key={f.id} className={styles.row}>
            <Avatar initials={f.initials} color="var(--mist)" size={34} />
            <div className={styles.info}>
              <span className={styles.name}>{f.name}</span>
              <span className={styles.meta}>{f.type}</span>
            </div>
            <span className={styles.badge}>{f.gap}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
