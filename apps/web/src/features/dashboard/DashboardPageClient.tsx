'use client';

import { DashboardHero } from './components/DashboardHero';
import { AgendaTile } from './components/AgendaTile';
import { KpiTile } from './components/KpiTile';
import { TreatmentMixTile } from './components/TreatmentMixTile';
import { ActionItemsTile } from './components/ActionItemsTile';
import { BirthdaysTile } from './components/BirthdaysTile';
import { FollowupsTile } from './components/FollowupsTile';
import { enabledDashboardWidgets } from './widgetConfig';
import styles from './DashboardPageClient.module.css';

export function DashboardPageClient(): JSX.Element {
  return (
    <div className={`${styles.root} cm-root`} data-testid="dashboard-page">
      <div className={styles.body}>
        <DashboardHero />

        <div className={styles.grid} data-testid="dashboard-grid">
          {/* Backed tiles — always rendered */}
          <div className={styles.areaSnap}>
            <AgendaTile />
          </div>

          <div className={styles.areaTrt}>
            <KpiTile widget="treatments" />
          </div>

          <div className={styles.areaPat}>
            <KpiTile widget="activePatients" />
          </div>

          {/* Gap tiles — rendered only when their capability flag is enabled.
              The single source of truth is `enabledDashboardWidgets`; no
              per-tile conditional logic lives inside the tile components. */}
          {enabledDashboardWidgets.has('treatmentMix') && (
            <div className={styles.areaMix}>
              <TreatmentMixTile />
            </div>
          )}

          {enabledDashboardWidgets.has('actionItems') && (
            <div className={styles.areaAct}>
              <ActionItemsTile />
            </div>
          )}

          {enabledDashboardWidgets.has('birthdays') && (
            <div className={styles.areaBday}>
              <BirthdaysTile />
            </div>
          )}

          {enabledDashboardWidgets.has('followups') && (
            <div className={styles.areaFoll}>
              <FollowupsTile />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
