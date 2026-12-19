import { getTranslations } from 'next-intl/server';

import { Panel } from '@/components/ui/Panel/Panel';
import { Skeleton } from '@/components/ui/Skeleton/Skeleton';
import {
  DASHBOARD_GRID_CLASSES,
  DASHBOARD_INNER_CLASSES,
  DASHBOARD_NUMBER_ROW_CLASSES,
  DASHBOARD_PAGE_CLASSES,
  DASHBOARD_STACK_CLASSES,
  DASHBOARD_TILE_ORDER,
} from '@/features/dashboard/dashboardGridClasses';
import { ActivityTileSkeleton } from '@/features/dashboard/skeletons/ActivityTileSkeleton';
import { AgendaTileSkeleton } from '@/features/dashboard/skeletons/AgendaTileSkeleton';
import { KpiTileSkeleton } from '@/features/dashboard/skeletons/KpiTileSkeleton';
import { ListTileSkeleton } from '@/features/dashboard/skeletons/ListTileSkeleton';
import { TreatmentMixTileSkeleton } from '@/features/dashboard/skeletons/TreatmentMixTileSkeleton';

import type { JSX } from 'react';

export default async function DashboardLoading(): Promise<JSX.Element> {
  const t = await getTranslations('dashboard');

  return (
    <div
      role="status"
      aria-label={t('loadingLabel')}
      data-testid="dashboard-loading"
      className={DASHBOARD_PAGE_CLASSES}
    >
      <div className={DASHBOARD_INNER_CLASSES}>
        <div className="mb-[20px] flex flex-col gap-[10px]">
          <Skeleton className="h-[32px] w-[260px] max-w-full" />
          <Skeleton className="h-[16px] w-[220px] max-w-full" />
          <div className="hidden gap-[10px] max-[640px]:flex">
            <Skeleton className="h-[44px] flex-1" />
            <Skeleton className="h-[44px] flex-1" />
          </div>
        </div>
        <div className={DASHBOARD_GRID_CLASSES}>
          <div className={DASHBOARD_STACK_CLASSES}>
            <div className={`min-w-0 ${DASHBOARD_TILE_ORDER.agenda}`}>
              <AgendaTileSkeleton decorative />
            </div>
            <div
              className={`${DASHBOARD_NUMBER_ROW_CLASSES} min-w-0 ${DASHBOARD_TILE_ORDER.numbers}`}
            >
              <KpiTileSkeleton title={t('treatments.title')} decorative />
              <KpiTileSkeleton title={t('activePatients.title')} decorative />
            </div>
            <div className={`min-w-0 ${DASHBOARD_TILE_ORDER.mix}`}>
              <TreatmentMixTileSkeleton decorative />
            </div>
          </div>
          <div className={DASHBOARD_STACK_CLASSES}>
            <div className={`min-w-0 ${DASHBOARD_TILE_ORDER.attention}`}>
              <ListTileSkeleton
                title={t('attention.title')}
                data-testid="action-items-skeleton"
                decorative
              />
            </div>
            <div className={`min-w-0 ${DASHBOARD_TILE_ORDER.followUps}`}>
              <ListTileSkeleton
                title={t('followups.title')}
                data-testid="followups-skeleton"
                decorative
              />
            </div>
            <div className={`min-w-0 ${DASHBOARD_TILE_ORDER.birthdays}`}>
              <ListTileSkeleton
                title={t('birthdays.title')}
                data-testid="birthdays-skeleton"
                decorative
              />
            </div>
          </div>
          <div className={`min-w-0 ${DASHBOARD_TILE_ORDER.activity}`}>
            <ActivityTileSkeleton decorative />
          </div>
          <div className={`min-w-0 ${DASHBOARD_TILE_ORDER.revenue}`}>
            <Panel className="px-[18px] pb-[18px] pt-[14px]">
              <Skeleton className="h-[20px] w-[140px]" />
              <div className="mt-[14px] flex items-center gap-[12px]">
                <Skeleton shape="square" className="h-[36px] w-[36px] shrink-0" />
                <Skeleton className="h-[14px] w-[55%]" />
              </div>
            </Panel>
          </div>
        </div>
      </div>
    </div>
  );
}
