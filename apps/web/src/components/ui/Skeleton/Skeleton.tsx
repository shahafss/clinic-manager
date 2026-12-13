import type { JSX } from 'react';

import clsx from 'clsx';

interface SkeletonProps {
  readonly shape?: 'bar' | 'square';
  /** Size only (height, width). */
  readonly className?: string;
}

export function Skeleton({ shape = 'bar', className }: SkeletonProps): JSX.Element {
  return (
    <span
      aria-hidden="true"
      className={clsx(
        'block bg-[linear-gradient(90deg,var(--pc-fill-2)_25%,var(--pc-shimmer)_50%,var(--pc-fill-2)_75%)] bg-[length:200%_100%] animate-pc-shimmer motion-reduce:animate-none',
        shape === 'square' ? 'rounded-[9px]' : 'rounded-pc-sm',
        className,
      )}
    />
  );
}
