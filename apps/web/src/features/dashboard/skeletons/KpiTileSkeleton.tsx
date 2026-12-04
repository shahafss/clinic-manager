'use client';
import type { JSX } from 'react';

export function KpiTileSkeleton(): JSX.Element {
  return (
    <div
      className="bg-surface rounded-lg p-7 flex flex-col gap-4"
      aria-busy="true"
      aria-label="Loading KPI data"
      data-testid="kpi-skeleton"
    >
      <div className="cm-shimmer rounded-sm h-[13px] w-[60%]" />
      <div className="cm-shimmer rounded-sm h-[42px] w-[45%]" />
      <div className="cm-shimmer rounded-sm h-[12px] w-1/2" />
    </div>
  );
}
