'use client';

import styles from './Legend.module.css';

interface LegendItem {
  /** Literal CSS color token or hex, e.g. 'var(--terra)' or '#c97b5a'. */
  color: string;
  /** Raw display label (treatment type name, already resolved). */
  label: string;
  value: number | string;
}

interface LegendProps {
  items: LegendItem[];
}

export function Legend({ items }: LegendProps): JSX.Element {
  return (
    <ul className={styles.list}>
      {items.map((item) => (
        <li key={item.label} className={styles.row}>
          <span
            className={styles.swatch}
            style={{ '--legend-color': item.color } as React.CSSProperties & Record<string, string>}
            aria-hidden="true"
          />
          <span className={styles.label}>{item.label}</span>
          <span className={styles.value}>{item.value}</span>
        </li>
      ))}
    </ul>
  );
}
