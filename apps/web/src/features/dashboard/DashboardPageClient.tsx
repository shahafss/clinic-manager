'use client';
import { DashboardHero } from './components/DashboardHero';
import { AgendaTile } from './components/AgendaTile';
import { KpiTile } from './components/KpiTile';
import { TreatmentMixTile } from './components/TreatmentMixTile';
import { ActionItemsTile } from './components/ActionItemsTile';
import { ActivityTile } from './components/ActivityTile';
import { BirthdaysTile } from './components/BirthdaysTile';
import { FollowupsTile } from './components/FollowupsTile';
import { enabledDashboardWidgets } from './widgetConfig';

import type { JSX } from 'react';

export function DashboardPageClient(): JSX.Element {
  return (
    <div
      className="cm-root w-full min-h-[var(--page-height)] bg-canvas"
      data-testid="dashboard-page"
    >
      <div className="pt-[26px] px-10 pb-9 flex flex-col gap-6 max-lg:pt-6 max-lg:px-6 max-lg:pb-8">
        <DashboardHero />

        <div
          className="grid gap-[18px] [grid-template-columns:repeat(12,1fr)] [grid-template-rows:auto_auto_auto] [grid-template-areas:'snap_snap_snap_snap_snap_snap_mix_mix_mix_act_act_act'_'trt_trt_trt_pat_pat_pat_bday_bday_bday_foll_foll_foll'_'alog_alog_alog_alog_alog_alog_alog_alog_alog_alog_alog_alog'] max-lg:[grid-template-columns:1fr] max-lg:[grid-template-areas:'snap'_'trt'_'pat'_'mix'_'act'_'bday'_'foll'_'alog']"
          data-testid="dashboard-grid"
        >
          {/* Backed tiles — always rendered */}
          <div className="[grid-area:snap] min-w-0">
            <AgendaTile />
          </div>

          <div className="[grid-area:trt] min-w-0">
            <KpiTile widget="treatments" />
          </div>

          <div className="[grid-area:pat] min-w-0">
            <KpiTile widget="activePatients" />
          </div>

          {/* Gap tiles — rendered only when their capability flag is enabled.
              The single source of truth is `enabledDashboardWidgets`; no
              per-tile conditional logic lives inside the tile components. */}
          {enabledDashboardWidgets.has('treatmentMix') && (
            <div className="[grid-area:mix] min-w-0">
              <TreatmentMixTile />
            </div>
          )}

          {enabledDashboardWidgets.has('actionItems') && (
            <div className="[grid-area:act] min-w-0">
              <ActionItemsTile />
            </div>
          )}

          {enabledDashboardWidgets.has('birthdays') && (
            <div className="[grid-area:bday] min-w-0">
              <BirthdaysTile />
            </div>
          )}

          {enabledDashboardWidgets.has('followups') && (
            <div className="[grid-area:foll] min-w-0">
              <FollowupsTile />
            </div>
          )}

          {enabledDashboardWidgets.has('activity') && (
            <div className="[grid-area:alog] min-w-0">
              <ActivityTile />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
