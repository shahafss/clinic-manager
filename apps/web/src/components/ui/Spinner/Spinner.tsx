import type { JSX } from 'react';

import clsx from 'clsx';

interface SpinnerProps {
  readonly size: 'sm' | 'lg';
  readonly tone: 'onColor' | 'teal';
  readonly label?: string;
}

const SIZE_CLASSES = {
  sm: 'w-[15px] h-[15px] border-2',
  lg: 'w-[32px] h-[32px] border-[3px]',
} as const;

const TONE_CLASSES = {
  onColor: 'border-solid border-white/40 border-t-white',
  teal: 'border-solid border-pc-line border-t-pc-teal',
} as const;

export function Spinner({ size, tone, label }: SpinnerProps): JSX.Element {
  return (
    <span
      className="relative inline-flex items-center justify-center"
      {...(label ? { role: 'status' } : { 'aria-hidden': true })}
    >
      <span
        className={clsx(
          'block rounded-full animate-pc-spin motion-reduce:animate-none',
          SIZE_CLASSES[size],
          TONE_CLASSES[tone],
        )}
      />
      {label ? <span className="sr-only">{label}</span> : null}
    </span>
  );
}
