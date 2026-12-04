'use client';

import type { CSSProperties, JSX } from 'react';

const ROWS = [0, 1, 2, 3, 4];

export function AgendaTileSkeleton(): JSX.Element {
  return (
    <div
      className="bg-surface rounded-lg p-7 flex flex-col gap-5"
      aria-busy="true"
      aria-label="Loading agenda"
      data-testid="agenda-skeleton"
    >
      {/* Section header skeleton */}
      <div className="flex items-center gap-[10px]">
        <div className="cm-shimmer w-5 h-5 rounded-full" />
        <div className="cm-shimmer rounded-sm w-[130px] h-4" />
      </div>

      {/* Row skeletons */}
      <ul className="list-none m-0 p-0 flex flex-col gap-[14px]" aria-hidden="true">
        {ROWS.map((i) => {
          const delay: CSSProperties = { animationDelay: `${i * 80}ms` };
          return (
            <li key={i} className="flex items-center gap-4">
              <div className="cm-shimmer rounded-sm w-11 h-[14px] flex-shrink-0" style={delay} />
              <div className="cm-shimmer w-9 h-9 rounded-full flex-shrink-0" style={delay} />
              <div className="flex-1 flex flex-col gap-[5px]">
                <div className="cm-shimmer rounded-sm w-[60%] h-[13px]" style={delay} />
                <div className="cm-shimmer rounded-sm w-[40%] h-[11px]" style={delay} />
              </div>
              <div
                className="cm-shimmer rounded-pill w-[66px] h-[22px] flex-shrink-0"
                style={delay}
              />
            </li>
          );
        })}
      </ul>
    </div>
  );
}
