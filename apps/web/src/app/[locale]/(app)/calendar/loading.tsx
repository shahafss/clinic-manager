import type { JSX } from 'react';

const PULSE = 'motion-safe:animate-pulse motion-reduce:animate-none';

/** Calendar skeleton: the page frame of CalendarPageClient with `pc-fill` bars for the toolbar and the grid. */
export default function CalendarLoading(): JSX.Element {
  return (
    <section className="pc-ui flex flex-col overflow-hidden bg-pc-ground px-[24px] pb-[24px] pt-[18px] [height:var(--page-height)] max-[640px]:p-0">
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-pc-xl border border-solid border-pc-hair bg-white max-[640px]:rounded-none max-[640px]:border-0">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-[12px] px-[18px] py-[14px]">
          <div className="flex flex-col gap-[6px]">
            <div className={`h-[22px] w-[160px] rounded-pc-sm bg-pc-fill ${PULSE}`} />
            <div className={`h-[13px] w-[80px] rounded-pc-sm bg-pc-fill ${PULSE}`} />
          </div>
          <div className="flex items-center gap-[12px]">
            <div className={`h-[40px] w-[84px] rounded-pc-md bg-pc-fill ${PULSE}`} />
            <div className={`h-[40px] w-[64px] rounded-pc-md bg-pc-fill ${PULSE}`} />
            <div className={`h-[40px] w-[190px] rounded-pc-md bg-pc-fill ${PULSE}`} />
            <div className={`h-[40px] w-[150px] rounded-pc-md bg-pc-fill ${PULSE}`} />
          </div>
        </div>

        {/* Grid: column headers, then hour rows */}
        <div className="flex min-h-0 flex-1 flex-col border-0 border-t border-solid border-pc-hair">
          <div className="flex border-0 border-b border-solid border-pc-hair">
            <div className="w-[64px] flex-none max-[640px]:w-[48px]" />
            {Array.from({ length: 7 }).map((_, i) => (
              <div
                key={i}
                className="flex h-[62px] flex-1 flex-col justify-center gap-[6px] border-0 border-s border-solid border-pc-hair px-[12px]"
              >
                <div className={`h-[13px] w-[32px] rounded-pc-sm bg-pc-fill ${PULSE}`} />
                <div className={`h-[21px] w-[24px] rounded-pc-sm bg-pc-fill ${PULSE}`} />
              </div>
            ))}
          </div>
          <div className="flex min-h-0 flex-1 flex-col">
            {Array.from({ length: 10 }).map((_, i) => (
              <div key={i} className="flex flex-1 border-0 border-b border-solid border-pc-hair">
                <div className="flex w-[64px] flex-none items-start justify-end pe-[10px] pt-[4px] max-[640px]:w-[48px]">
                  <div className={`h-[12px] w-[32px] rounded-pc-sm bg-pc-fill ${PULSE}`} />
                </div>
                <div className="flex-1 border-0 border-s border-solid border-pc-hair" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
