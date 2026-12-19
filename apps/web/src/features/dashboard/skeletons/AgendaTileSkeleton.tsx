'use client';

import clsx from 'clsx';
import { useLocale, useTranslations } from 'next-intl';
import type { JSX } from 'react';

import { Panel } from '@/components/ui/Panel/Panel';
import { Skeleton } from '@/components/ui/Skeleton/Skeleton';

import { skeletonStatusProps } from './skeletonStatusProps';

import { agendaTimeWidthClasses } from '../agendaTimeClasses';

const ROWS = [0, 1, 2, 3, 4];

interface AgendaTileSkeletonProps {
  /** Inside the loading screen, which is itself the one status. */
  readonly decorative?: boolean;
}

export function AgendaTileSkeleton({ decorative = false }: AgendaTileSkeletonProps): JSX.Element {
  const t = useTranslations('dashboard');
  const locale = useLocale();
  return (
    <Panel
      {...skeletonStatusProps(decorative, t('tileLoading', { title: t('agenda.title') }))}
      data-testid="agenda-skeleton"
    >
      <div className="px-[18px] pt-[14px]">
        <Skeleton className="h-[20px] w-[140px]" />
      </div>
      <ul className="m-0 list-none p-[14px_18px_18px]">
        {ROWS.map((row) => (
          <li
            key={row}
            className="flex items-center gap-[12px] border-0 border-b border-solid border-pc-hair py-[11px] first:pt-0 last:border-b-0 last:pb-0"
          >
            <Skeleton className={clsx('h-[16px] shrink-0', agendaTimeWidthClasses(locale))} />
            <Skeleton shape="square" className="h-[28px] w-[28px] shrink-0 max-[640px]:hidden" />
            <Skeleton className="h-[16px] w-[30%]" />
            <Skeleton className="h-[22px] w-[72px]" />
            <Skeleton className="ms-auto h-[22px] w-[64px] shrink-0" />
          </li>
        ))}
      </ul>
    </Panel>
  );
}
