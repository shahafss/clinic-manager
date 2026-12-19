import type { schemas } from '@clinic/shared';

export type MixSegment = schemas.TreatmentMixItem & { readonly grow: number };

/** Bar segments for the treatment mix: zero counts dropped, `grow` is the flex-grow. */
export function mixSegments(mix: readonly schemas.TreatmentMixItem[]): MixSegment[] {
  return mix
    .filter((item) => item.count > 0)
    .map((item) => ({ name: item.name, color: item.color, count: item.count, grow: item.count }));
}
