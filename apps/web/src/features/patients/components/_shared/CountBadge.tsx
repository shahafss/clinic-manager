'use client';
import type { JSX } from 'react';

interface CountBadgeProps {
  n: number;
}

export function CountBadge({ n }: CountBadgeProps): JSX.Element {
  return (
    <span className="inline-flex items-center justify-center min-w-[22px] h-[22px] px-1.5 rounded-full bg-surface-2 text-2xs font-bold text-ink-2 leading-none shrink-0">
      {n}
    </span>
  );
}
