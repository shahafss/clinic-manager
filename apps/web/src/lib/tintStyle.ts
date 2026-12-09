import type { CSSProperties } from 'react';

import type { TreatmentTint } from '@clinic/utils/treatment-type';

/** The one inline style of the calendar: the two custom properties a tinted element reads. */
export function tintStyle(tint: TreatmentTint): CSSProperties {
  return { '--tint-bg': tint.background, '--tint-fg': tint.foreground };
}
