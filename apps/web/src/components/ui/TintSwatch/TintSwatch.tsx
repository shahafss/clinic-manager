import type { JSX } from 'react';

import clsx from 'clsx';

import { treatmentTint } from '@clinic/utils/treatment-type';

import { tintStyle } from '@/lib/tintStyle';

interface TintSwatchProps {
  readonly colorHex: string;
  readonly size?: 12 | 14;
}

export function TintSwatch({ colorHex, size = 12 }: TintSwatchProps): JSX.Element {
  return (
    <span
      aria-hidden="true"
      style={tintStyle(treatmentTint(colorHex))}
      className={clsx(
        'inline-block shrink-0 rounded-[3px] bg-[var(--tint-fg)]',
        size === 14 ? 'h-[14px] w-[14px]' : 'h-[12px] w-[12px]',
      )}
    />
  );
}
