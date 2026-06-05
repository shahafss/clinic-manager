'use client';

import styles from './AgendaTileSkeleton.module.css';

/** Renders ~5 agenda-row-shaped shimmer placeholders. */
export function AgendaTileSkeleton(): JSX.Element {
  const rows = [0, 1, 2, 3, 4];

  return (
    <div
      className={styles.tile}
      aria-busy="true"
      aria-label="Loading agenda"
      data-testid="agenda-skeleton"
    >
      {/* Section header skeleton */}
      <div className={styles.header}>
        <div className={styles.headerIcon} />
        <div className={styles.headerTitle} />
      </div>

      {/* Row skeletons */}
      <ul className={styles.list} aria-hidden="true">
        {rows.map((i) => (
          <li key={i} className={styles.row}>
            {/* Time column */}
            <div className={styles.time} />
            {/* Avatar circle */}
            <div className={styles.avatar} />
            {/* Name + type bars */}
            <div className={styles.textGroup}>
              <div className={styles.name} />
              <div className={styles.type} />
            </div>
            {/* Status pill */}
            <div className={styles.pill} />
          </li>
        ))}
      </ul>
    </div>
  );
}
