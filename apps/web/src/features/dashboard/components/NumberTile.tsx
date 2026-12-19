'use client';

import { useFormatter, useTranslations } from 'next-intl';
import type { JSX } from 'react';

import { KpiTileSkeleton } from '../skeletons/KpiTileSkeleton';
import { DashboardCard } from './DashboardCard';
import { TileError } from './TileError';

type NumberWidget = 'treatments' | 'activePatients';

interface NumberTileProps {
  readonly widget: NumberWidget;
  readonly title: string;
  readonly value: number | undefined;
  /** The quiet line under the figure. */
  readonly line?: string | undefined;
  readonly isLoading: boolean;
  readonly isError: boolean;
  readonly onRetry: () => void;
}

export function NumberTile({
  widget,
  title,
  value,
  line,
  isLoading,
  isError,
  onRetry,
}: NumberTileProps): JSX.Element {
  const t = useTranslations('dashboard');
  const format = useFormatter();

  if (isLoading) {
    return <KpiTileSkeleton title={title} />;
  }

  if (isError || value === undefined) {
    return (
      <DashboardCard title={title}>
        <TileError
          message={t('errorRetry')}
          retryLabel={t('retry')}
          onRetry={onRetry}
          errorTestId={`kpi-error-${widget}`}
          retryTestId={`kpi-retry-${widget}`}
        />
      </DashboardCard>
    );
  }

  return (
    <DashboardCard
      title={title}
      data-testid={`kpi-tile-${widget}`}
      bodyClassName="px-[18px] pb-[18px]"
    >
      <span className="mt-[6px] block text-[34px] font-semibold leading-none tabular-nums text-pc-plum">
        {format.number(value)}
      </span>
      {line ? <p className="m-0 mt-[8px] text-[13.5px] text-pc-quiet">{line}</p> : null}
    </DashboardCard>
  );
}
