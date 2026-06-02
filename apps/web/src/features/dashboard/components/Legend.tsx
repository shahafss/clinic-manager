'use client';

import { useTranslations } from 'next-intl';

import styles from './Legend.module.css';

interface LegendItem {
  /** Literal CSS color token, e.g. 'var(--terra)' or '#c97b5a'. */
  color: string;
  /** i18n key relative to the 'dashboard' namespace. */
  labelKey: string;
  value: number | string;
}

interface LegendProps {
  items: LegendItem[];
}

export function Legend({ items }: LegendProps): JSX.Element {
  const t = useTranslations('dashboard') as unknown as (key: string) => string;

  return (
    <ul className={styles.list}>
      {items.map((item) => (
        <li key={item.labelKey} className={styles.row}>
          <span
            className={styles.swatch}
            style={{ '--legend-color': item.color } as React.CSSProperties & Record<string, string>}
            aria-hidden="true"
          />
          <span className={styles.label}>{t(item.labelKey)}</span>
          <span className={styles.value}>{item.value}</span>
        </li>
      ))}
    </ul>
  );
}
