import { treatmentTint } from '@clinic/utils/treatment-type';
import clsx from 'clsx';

import { tintStyle } from '@/lib/tintStyle';

import type { JSX } from 'react';

interface TreatmentSquareProps {
  readonly colorHex: string;
  /** An inactive type: the square is drawn at 60% opacity. */
  readonly inactive?: boolean;
}

/** The 36px rounded square in a treatment type's tint ground (decorative). */
export function TreatmentSquare({ colorHex, inactive = false }: TreatmentSquareProps): JSX.Element {
  return (
    <span
      aria-hidden="true"
      style={tintStyle(treatmentTint(colorHex))}
      className={clsx(
        'block h-[36px] w-[36px] shrink-0 rounded-[9px] bg-[var(--tint-bg)]',
        inactive && 'opacity-60',
      )}
    />
  );
}
