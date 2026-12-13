import type { JSX } from 'react';

import clsx from 'clsx';

import { fullNameInitials } from '@clinic/utils/dashboard';
import type { AvatarTintIndex } from '@clinic/utils/patient';

type AvatarSize = 'sm' | 'md' | 'lg' | 'phoneLg';

interface InitialsAvatarProps {
  readonly name: string;
  readonly tint: AvatarTintIndex;
  readonly size: AvatarSize;
  /** Size overrides only, for example the phone size of the `lg` avatar. */
  readonly className?: string;
}

const SIZE_CLASSES: Record<AvatarSize, string> = {
  sm: 'h-[28px] w-[28px] rounded-[7px] text-[11.5px]',
  md: 'h-[36px] w-[36px] rounded-[9px] text-[13px]',
  lg: 'h-[64px] w-[64px] rounded-pc-2xl text-[22px]',
  phoneLg: 'h-[52px] w-[52px] rounded-pc-xl text-[18px]',
};

const TINT_CLASSES: Record<AvatarTintIndex, string> = {
  1: 'bg-pc-tint-1-bg text-pc-tint-1-fg',
  2: 'bg-pc-tint-2-bg text-pc-tint-2-fg',
  3: 'bg-pc-tint-3-bg text-pc-tint-3-fg',
  4: 'bg-pc-tint-4-bg text-pc-tint-4-fg',
  5: 'bg-pc-tint-5-bg text-pc-tint-5-fg',
  6: 'bg-pc-tint-6-bg text-pc-tint-6-fg',
  7: 'bg-pc-tint-7-bg text-pc-tint-7-fg',
};

export function InitialsAvatar({ name, tint, size, className }: InitialsAvatarProps): JSX.Element {
  return (
    <span
      aria-hidden="true"
      className={clsx(
        'inline-flex shrink-0 items-center justify-center font-pc font-semibold',
        SIZE_CLASSES[size],
        TINT_CLASSES[tint],
        className,
      )}
    >
      {fullNameInitials(name)}
    </span>
  );
}
