import { AgendaTileSkeleton } from '@/features/dashboard/skeletons/AgendaTileSkeleton';
import { KpiTileSkeleton } from '@/features/dashboard/skeletons/KpiTileSkeleton';
import styles from './loading.module.css';

export default function DashboardLoading(): JSX.Element {
  return (
    <div className={`${styles.root} cm-root`}>
      <div className={styles.body}>
        {/* Hero skeleton — same gradient as DashboardHero for a seamless transition */}
        <div className={styles.hero} aria-hidden="true">
          <div className={`${styles.heroBar} ${styles.heroDate}`} />
          <div className={`${styles.heroBar} ${styles.heroGreeting}`} />
          <div className={`${styles.heroBar} ${styles.heroSummary}`} />
          <div className={styles.heroActions}>
            <div className={`${styles.heroBar} ${styles.heroAction}`} />
            <div className={`${styles.heroBar} ${styles.heroAction}`} />
          </div>
        </div>

        {/* Bento grid — mirrors the live DashboardPageClient grid areas */}
        <div className={styles.grid} role="status" aria-label="Loading dashboard">
          <div className={styles.areaSnap}>
            <AgendaTileSkeleton />
          </div>
          <div className={styles.areaMix}>
            <KpiTileSkeleton />
          </div>
          <div className={styles.areaAct}>
            <KpiTileSkeleton />
          </div>
          <div className={styles.areaTrt}>
            <KpiTileSkeleton />
          </div>
          <div className={styles.areaPat}>
            <KpiTileSkeleton />
          </div>
          <div className={styles.areaBday}>
            <KpiTileSkeleton />
          </div>
          <div className={styles.areaFoll}>
            <KpiTileSkeleton />
          </div>
        </div>
      </div>
    </div>
  );
}
