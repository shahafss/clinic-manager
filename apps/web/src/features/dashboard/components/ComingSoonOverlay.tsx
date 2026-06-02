'use client';

import { useTranslations } from 'next-intl';

import { Icon } from '../atoms/Icon';
import styles from './ComingSoonOverlay.module.css';

/**
 * A sleek corner badge marking a tile as showing placeholder (not yet live)
 * data. Decorative + informational; does not trap focus or block the tile.
 */
export function ComingSoonOverlay(): JSX.Element {
  const t = useTranslations('dashboard');

  return (
    <span className={styles.badge} aria-label={t('comingSoon')}>
      <Icon name="clock" size={12} stroke={2} aria-hidden />
      {t('comingSoon')}
    </span>
  );
}
