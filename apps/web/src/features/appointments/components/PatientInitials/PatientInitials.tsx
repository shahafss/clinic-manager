import type { JSX } from 'react';

import clsx from 'clsx';

import { fullNameInitials } from '@clinic/utils/dashboard';
import { treatmentTint } from '@clinic/utils/treatment-type';

import { tintStyle } from '@/lib/tintStyle';

interface PatientInitialsProps {
  readonly name: string;
  readonly colorHex?: string | undefined;
  /** `lg` is the 44px circle of the phone sheet. */
  readonly size?: 'md' | 'lg';
}

export function PatientInitials({
  name,
  colorHex,
  size = 'md',
}: PatientInitialsProps): JSX.Element {
  return (
    <span
      aria-hidden="true"
      style={tintStyle(treatmentTint(colorHex ?? ''))}
      className={clsx(
        'inline-flex shrink-0 items-center justify-center rounded-full bg-[var(--tint-bg)] font-pc text-[15px] font-semibold text-[var(--tint-fg)]',
        size === 'lg' ? 'h-[44px] w-[44px]' : 'h-[40px] w-[40px]',
      )}
    >
      {fullNameInitials(name)}
    </span>
  );
}
