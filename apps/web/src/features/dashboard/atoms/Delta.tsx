'use client';
import clsx from 'clsx';

import { Icon } from './Icon';

import type { JSX } from 'react';

interface DeltaProps {
  value?: number;
  suffix?: string;
}

export function Delta({ value, suffix = '%' }: DeltaProps): JSX.Element | null {
  if (value === undefined) return null;

  const isUp = value >= 0;

  return (
    <span
      className={clsx(
        'inline-flex items-center gap-[3px] text-[12.5px] font-bold py-[2px] pe-2 ps-[6px] rounded-pill whitespace-nowrap',
        isUp ? 'text-sage bg-sage-soft' : 'text-terra bg-terra-soft',
      )}
    >
      <Icon name={isUp ? 'arrowUp' : 'arrowDown'} size={12} stroke={2.6} aria-hidden />
      {isUp ? '+' : ''}
      {value}
      {suffix}
    </span>
  );
}
