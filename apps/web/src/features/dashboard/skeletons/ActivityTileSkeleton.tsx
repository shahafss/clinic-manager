'use client';

import type { CSSProperties, JSX } from 'react';

const ROWS = [0, 1, 2, 3, 4];

export function ActivityTileSkeleton(): JSX.Element {
  return (
    <div
      className="bg-surface rounded-lg p-7 flex flex-col gap-5"
      aria-busy="true"
      aria-label="Loading activity"
      data-testid="activity-skeleton"
    >
      <div className="flex items-center gap-[10px]">
        <div className="cm-shimmer w-5 h-5 rounded-full" />
        <div className="cm-shimmer rounded-sm w-[140px] h-4" />
      </div>

      <ul className="list-none m-0 p-0 flex flex-col gap-[12px]" aria-hidden="true">
        {ROWS.map((i) => {
          const delay: CSSProperties = { animationDelay: `${i * 70}ms` };
          return (
            <li key={i} className="flex items-center gap-3">
              <div className="cm-shimmer w-8 h-8 rounded-full flex-shrink-0" style={delay} />
              <div className="flex-1 flex flex-col gap-[5px]">
                <div className="cm-shimmer rounded-sm w-[55%] h-[13px]" style={delay} />
                <div className="cm-shimmer rounded-sm w-[30%] h-[11px]" style={delay} />
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
