'use client';

import { useTranslations } from 'next-intl';
import type { JSX } from 'react';

import { Panel } from '@/components/ui/Panel/Panel';
import { Skeleton } from '@/components/ui/Skeleton/Skeleton';

import { skeletonStatusProps } from './skeletonStatusProps';

interface KpiTileSkeletonProps {
  /** The tile's title, named in the accessible label. */
  readonly title: string;
  /** Inside the loading screen, which is itself the one status. */
  readonly decorative?: boolean;
}

export function KpiTileSkeleton({ title, decorative = false }: KpiTileSkeletonProps): JSX.Element {
  const t = useTranslations('dashboard');
  return (
    <Panel
      {...skeletonStatusProps(decorative, t('tileLoading', { title }))}
      data-testid="kpi-skeleton"
      className="px-[18px] pb-[18px] pt-[14px]"
    >
      <Skeleton className="h-[20px] w-[60%]" />
      <Skeleton className="mt-[10px] h-[34px] w-[64px]" />
      <Skeleton className="mt-[8px] h-[14px] w-[45%]" />
    </Panel>
  );
}
