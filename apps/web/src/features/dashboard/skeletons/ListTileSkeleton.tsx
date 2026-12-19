'use client';

import { useTranslations } from 'next-intl';
import type { JSX } from 'react';

import { Panel } from '@/components/ui/Panel/Panel';
import { Skeleton } from '@/components/ui/Skeleton/Skeleton';

import { skeletonStatusProps } from './skeletonStatusProps';

import { DASHBOARD_ROW_AVATAR_CLASSES, DASHBOARD_ROW_CLASSES } from '../dashboardRowClasses';

interface ListTileSkeletonProps {
  /** The tile's title, named in the accessible label. */
  readonly title: string;
  readonly 'data-testid': string;
  /** Inside the loading screen, which is itself the one status. */
  readonly decorative?: boolean;
}

const ROWS = 3;

/** The loading state of a tile that lists people: a title bar and avatar rows. */
export function ListTileSkeleton({
  title,
  'data-testid': testId,
  decorative = false,
}: ListTileSkeletonProps): JSX.Element {
  const t = useTranslations('dashboard');
  return (
    <Panel {...skeletonStatusProps(decorative, t('tileLoading', { title }))} data-testid={testId}>
      <div className="px-[18px] pt-[14px]">
        <Skeleton className="h-[20px] w-[140px]" />
      </div>
      <ul className="m-0 list-none p-[14px_18px_18px]">
        {Array.from({ length: ROWS }, (_, row) => (
          <li key={row} className={DASHBOARD_ROW_CLASSES}>
            <Skeleton
              shape="square"
              className={`h-[28px] w-[28px] shrink-0 ${DASHBOARD_ROW_AVATAR_CLASSES}`}
            />
            <div className="flex min-w-0 flex-1 flex-col gap-[6px]">
              <Skeleton className="h-[14px] w-[45%]" />
              <Skeleton className="h-[12px] w-[30%]" />
            </div>
            <Skeleton className="h-[22px] w-[64px] shrink-0" />
          </li>
        ))}
      </ul>
    </Panel>
  );
}
