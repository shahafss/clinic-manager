'use client';

import { useTranslations } from 'next-intl';
import type { JSX } from 'react';

import { ActionItemsTile } from './components/ActionItemsTile';
import { ActivityTile } from './components/ActivityTile';
import { AgendaTile } from './components/AgendaTile';
import { BirthdaysTile } from './components/BirthdaysTile';
import { DashboardHeading } from './components/DashboardHeading';
import { FollowupsTile } from './components/FollowupsTile';
import { NumberTile } from './components/NumberTile';
import { RevenueTile } from './components/RevenueTile';
import { TreatmentMixTile } from './components/TreatmentMixTile';
import {
  DASHBOARD_GRID_CLASSES,
  DASHBOARD_INNER_CLASSES,
  DASHBOARD_NUMBER_ROW_CLASSES,
  DASHBOARD_PAGE_CLASSES,
  DASHBOARD_STACK_CLASSES,
  DASHBOARD_TILE_ORDER,
} from './dashboardGridClasses';
import { useDashboardMetrics } from './hooks/useDashboardMetrics';

export function DashboardPageClient(): JSX.Element {
  const t = useTranslations('dashboard');
  const { data: metrics, isPending, isError, refetch } = useDashboardMetrics();

  return (
    <main className={DASHBOARD_PAGE_CLASSES} data-testid="dashboard-page">
      <div className={DASHBOARD_INNER_CLASSES}>
        <DashboardHeading />
        <div className={DASHBOARD_GRID_CLASSES} data-testid="dashboard-grid">
          <div className={DASHBOARD_STACK_CLASSES}>
            <div className={`min-w-0 ${DASHBOARD_TILE_ORDER.agenda}`}>
              <AgendaTile />
            </div>
            <div
              className={`${DASHBOARD_NUMBER_ROW_CLASSES} min-w-0 ${DASHBOARD_TILE_ORDER.numbers}`}
            >
              <NumberTile
                widget="treatments"
                title={t('treatments.title')}
                value={metrics?.appointmentsThisWeek}
                line={
                  metrics
                    ? t('treatments.monthLine', { count: metrics.appointmentsThisMonth })
                    : undefined
                }
                isLoading={isPending}
                isError={isError}
                onRetry={() => refetch()}
              />
              <NumberTile
                widget="activePatients"
                title={t('activePatients.title')}
                value={metrics?.activePatients}
                isLoading={isPending}
                isError={isError}
                onRetry={() => refetch()}
              />
            </div>
            <div className={`min-w-0 ${DASHBOARD_TILE_ORDER.mix}`}>
              <TreatmentMixTile />
            </div>
          </div>
          <div className={DASHBOARD_STACK_CLASSES}>
            <div className={`min-w-0 ${DASHBOARD_TILE_ORDER.attention}`}>
              <ActionItemsTile />
            </div>
            <div className={`min-w-0 ${DASHBOARD_TILE_ORDER.followUps}`}>
              <FollowupsTile />
            </div>
            <div className={`min-w-0 ${DASHBOARD_TILE_ORDER.birthdays}`}>
              <BirthdaysTile />
            </div>
          </div>
          <div className={`min-w-0 ${DASHBOARD_TILE_ORDER.activity}`}>
            <ActivityTile />
          </div>
          <div className={`min-w-0 ${DASHBOARD_TILE_ORDER.revenue}`}>
            <RevenueTile />
          </div>
        </div>
      </div>
    </main>
  );
}
