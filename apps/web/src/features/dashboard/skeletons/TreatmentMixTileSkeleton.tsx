'use client';

import { useTranslations } from 'next-intl';
import type { JSX } from 'react';

import { Panel } from '@/components/ui/Panel/Panel';
import { Skeleton } from '@/components/ui/Skeleton/Skeleton';

import { skeletonStatusProps } from './skeletonStatusProps';

const LEGEND_ROWS = [0, 1, 2, 3];

interface TreatmentMixTileSkeletonProps {
  /** Inside the loading screen, which is itself the one status. */
  readonly decorative?: boolean;
}

export function TreatmentMixTileSkeleton({
  decorative = false,
}: TreatmentMixTileSkeletonProps): JSX.Element {
  const t = useTranslations('dashboard');
  return (
    <Panel
      {...skeletonStatusProps(decorative, t('tileLoading', { title: t('treatmentMix.title') }))}
      data-testid="treatment-mix-skeleton"
      className="px-[18px] pb-[18px] pt-[14px]"
    >
      <Skeleton className="h-[20px] w-[40%]" />
      <Skeleton className="mb-[14px] mt-[12px] h-[12px] w-full" />
      <ul className="m-0 grid list-none grid-cols-2 gap-x-[14px] gap-y-[8px] p-0 max-[640px]:grid-cols-1">
        {LEGEND_ROWS.map((row) => (
          <li key={row} className="flex items-center gap-[8px]">
            <Skeleton className="h-[14px] w-[14px] shrink-0" />
            <Skeleton className="h-[14px] flex-1" />
          </li>
        ))}
      </ul>
    </Panel>
  );
}
