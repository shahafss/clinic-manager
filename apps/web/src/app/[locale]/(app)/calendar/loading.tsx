import type { JSX } from 'react';
/** Calendar skeleton — mirrors the toolbar/grid silhouette while data loads. */
export default function CalendarLoading(): JSX.Element {
  return (
    <section className="flex flex-col [height:calc(100vh-var(--header-height))] [height:var(--page-height)] p-4 overflow-hidden max-sm:p-2">
      <div className="flex flex-col flex-1 min-h-0 bg-surface border border-line rounded-md overflow-hidden animate-pulse">
        {/* Toolbar skeleton */}
        <div className="flex flex-wrap items-center justify-between gap-3 py-5 px-6 border-b border-line">
          {/* Title block */}
          <div className="flex flex-col gap-1.5">
            <div className="h-5 w-36 rounded-sm bg-surface-3" />
            <div className="h-3 w-20 rounded-sm bg-surface-3" />
          </div>
          {/* Nav cluster */}
          <div className="flex items-center gap-3 ms-auto">
            <div className="flex gap-1">
              <div className="w-[38px] h-[38px] rounded-pill bg-surface-3" />
              <div className="w-[38px] h-[38px] rounded-pill bg-surface-3" />
            </div>
            <div className="w-20 h-[38px] rounded-pill bg-surface-3" />
            <div className="w-32 h-[38px] rounded-pill bg-surface-3" />
            <div className="w-[38px] h-[38px] rounded-pill bg-terra-soft" />
          </div>
        </div>

        {/* Grid skeleton — column headers + slot rows */}
        <div className="flex-1 min-h-0 flex flex-col">
          {/* Column header row */}
          <div className="flex border-b border-line">
            {/* Gutter */}
            <div className="w-14 flex-none border-e border-line" />
            {/* 7 day columns */}
            {Array.from({ length: 7 }).map((_, i) => (
              <div
                key={i}
                className="flex-1 h-9 border-e border-line last:border-e-0 flex items-center justify-center"
              >
                <div className="h-3 w-8 rounded-sm bg-surface-3" />
              </div>
            ))}
          </div>
          {/* Slot rows */}
          <div className="flex-1 flex flex-col">
            {Array.from({ length: 10 }).map((_, i) => (
              <div key={i} className="flex border-b border-line-2 flex-1">
                <div className="w-14 flex-none border-e border-line flex items-center justify-end pe-2">
                  <div className="h-2.5 w-10 rounded-sm bg-surface-3" />
                </div>
                <div className="flex-1" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
