'use client';

import styles from './KpiTileSkeleton.module.css';

export function KpiTileSkeleton(): JSX.Element {
  return (
    <div
      className={styles.tile}
      aria-busy="true"
      aria-label="Loading KPI data"
      data-testid="kpi-skeleton"
    >
      {/* Kicker label bar */}
      <div className={styles.kicker} />
      {/* Large number block */}
      <div className={styles.number} />
      {/* Optional secondary / subtitle line */}
      <div className={styles.secondary} />
    </div>
  );
}
