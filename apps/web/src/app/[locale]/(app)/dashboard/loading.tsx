import { AgendaTileSkeleton } from '@/features/dashboard/skeletons/AgendaTileSkeleton';
import { KpiTileSkeleton } from '@/features/dashboard/skeletons/KpiTileSkeleton';

import type { JSX } from 'react';

const SHIMMER_STYLE = {
  background:
    'linear-gradient(90deg, rgba(180,140,110,0.22) 25%, rgba(220,190,160,0.32) 50%, rgba(180,140,110,0.22) 75%) 200% center / 200% 100%',
} as const;

const shimmerCls = 'rounded-sm animate-cm-shimmer motion-reduce:animate-none';

export default function DashboardLoading(): JSX.Element {
  return (
    <div className="w-full min-h-[var(--page-height)] bg-canvas cm-root">
      <div className="pt-[26px] px-10 pb-9 flex flex-col gap-6 max-lg:pt-6 max-lg:px-6 max-lg:pb-8">
        {/* Hero skeleton — same gradient as DashboardHero for a seamless transition */}
        <div
          className="relative overflow-hidden border border-line-2 rounded-xl py-[26px] px-[30px] flex flex-col gap-[14px]"
          style={{
            background:
              'linear-gradient(120deg, var(--sand-soft, #f3e4d1) 0%, var(--terra-soft, #f3ddd0) 55%, #f6e9df 100%)',
          }}
          aria-hidden="true"
        >
          <div className={`${shimmerCls} w-[145px] h-[14px]`} style={SHIMMER_STYLE} />
          <div className={`${shimmerCls} w-[55%] h-[40px]`} style={SHIMMER_STYLE} />
          <div className={`${shimmerCls} w-[42%] h-[14px]`} style={SHIMMER_STYLE} />
          <div className="flex gap-[10px] mt-[4px]">
            <div className={`${shimmerCls} w-[148px] h-[38px] rounded-md`} style={SHIMMER_STYLE} />
            <div className={`${shimmerCls} w-[148px] h-[38px] rounded-md`} style={SHIMMER_STYLE} />
          </div>
        </div>

        {/* Bento grid — mirrors the live DashboardPageClient grid areas */}
        <div
          className="grid [gap:18px] [grid-template-columns:repeat(12,1fr)] [grid-template-areas:'snap_snap_snap_snap_snap_snap_mix_mix_mix_act_act_act'_'trt_trt_trt_pat_pat_pat_bday_bday_bday_foll_foll_foll'] max-lg:[grid-template-columns:1fr] max-lg:[grid-template-areas:'snap'_'trt'_'pat'_'mix'_'act'_'bday'_'foll']"
          role="status"
          aria-label="Loading dashboard"
        >
          <div className="[grid-area:snap] min-w-0">
            <AgendaTileSkeleton />
          </div>
          <div className="[grid-area:mix] min-w-0">
            <KpiTileSkeleton />
          </div>
          <div className="[grid-area:act] min-w-0">
            <KpiTileSkeleton />
          </div>
          <div className="[grid-area:trt] min-w-0">
            <KpiTileSkeleton />
          </div>
          <div className="[grid-area:pat] min-w-0">
            <KpiTileSkeleton />
          </div>
          <div className="[grid-area:bday] min-w-0">
            <KpiTileSkeleton />
          </div>
          <div className="[grid-area:foll] min-w-0">
            <KpiTileSkeleton />
          </div>
        </div>
      </div>
    </div>
  );
}
