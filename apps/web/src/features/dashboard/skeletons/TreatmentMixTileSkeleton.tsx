'use client';

import styles from './TreatmentMixTileSkeleton.module.css';

/** Shimmer placeholder shown while the treatment-mix data loads. */
export function TreatmentMixTileSkeleton(): JSX.Element {
  return (
    <div
      className={styles.tile}
      aria-busy="true"
      aria-label="Loading treatment mix"
      data-testid="treatment-mix-skeleton"
    >
      <div className={styles.header} />
      <div className={styles.body}>
        <div className={styles.donut} />
        <ul className={styles.legend}>
          {Array.from({ length: 4 }).map((_, i) => (
            <li key={i} className={styles.legendRow}>
              <div className={styles.swatch} />
              <div className={styles.bar} />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
