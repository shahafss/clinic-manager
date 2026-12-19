'use client';

import { useTranslations } from 'next-intl';
import type { JSX } from 'react';

import { Panel } from '@/components/ui/Panel/Panel';
import { Skeleton } from '@/components/ui/Skeleton/Skeleton';

import { skeletonStatusProps } from './skeletonStatusProps';

import { DASHBOARD_ROW_CLASSES } from '../dashboardRowClasses';

const ROWS = [0, 1, 2, 3, 4];

interface ActivityTileSkeletonProps {
  /** Inside the loading screen, which is itself the one status. */
  readonly decorative?: boolean;
}

export function ActivityTileSkeleton({
  decorative = false,
}: ActivityTileSkeletonProps): JSX.Element {
  const t = useTranslations('dashboard');
  return (
    <Panel
      {...skeletonStatusProps(decorative, t('tileLoading', { title: t('activity.title') }))}
      data-testid="activity-skeleton"
    >
      <div className="px-[18px] pt-[14px]">
        <Skeleton className="h-[20px] w-[140px]" />
      </div>
      <ul className="m-0 list-none p-[14px_18px_18px]">
        {ROWS.map((row) => (
          <li key={row} className={DASHBOARD_ROW_CLASSES}>
            <Skeleton className="h-[18px] w-[18px] shrink-0" />
            <Skeleton className="h-[14px] w-[50%]" />
            <Skeleton className="ms-auto h-[14px] w-[44px] shrink-0" />
          </li>
        ))}
      </ul>
    </Panel>
  );
}
