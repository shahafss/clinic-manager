import type { JSX } from 'react';

import { treatmentTint } from '@clinic/utils/treatment-type';
import type { MixSegment } from '@clinic/utils/dashboard';

import { tintStyle } from '@/lib/tintStyle';

interface TreatmentMixBarProps {
  readonly segments: readonly MixSegment[];
}

/** The month's treatment mix as one bar; the legend beside it carries the numbers as text. */
export function TreatmentMixBar({ segments }: TreatmentMixBarProps): JSX.Element {
  return (
    <div
      aria-hidden="true"
      className="mb-[14px] mt-[6px] flex h-[12px] gap-[2px] overflow-hidden rounded-[6px]"
    >
      {segments.map((segment) => (
        <span
          key={segment.name}
          style={{ ...tintStyle(treatmentTint(segment.color)), flexGrow: segment.grow }}
          className="min-w-[3px] bg-[var(--tint-fg)] opacity-[.78]"
        />
      ))}
    </div>
  );
}
