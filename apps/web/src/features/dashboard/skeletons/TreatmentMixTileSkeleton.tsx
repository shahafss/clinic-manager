'use client';
import type { JSX } from 'react';

export function TreatmentMixTileSkeleton(): JSX.Element {
  return (
    <div
      className="bg-[linear-gradient(160deg,var(--surface)_60%,var(--sand-soft))] rounded-lg p-7 flex flex-col gap-4"
      aria-busy="true"
      aria-label="Loading treatment mix"
      data-testid="treatment-mix-skeleton"
    >
      <div className="cm-shimmer rounded-sm h-[14px] w-[55%]" />

      <div className="flex items-center gap-7 flex-wrap">
        <div className="cm-shimmer w-[132px] h-[132px] rounded-full flex-shrink-0" />

        <ul className="list-none m-0 p-0 flex flex-col gap-3 flex-1">
          {Array.from({ length: 4 }).map((_, i) => (
            <li key={i} className="flex items-center gap-2">
              <div className="cm-shimmer w-[10px] h-[10px] rounded-[3px] flex-shrink-0" />
              <div className="cm-shimmer rounded-sm h-3 flex-1" />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
