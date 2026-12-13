import type { JSX } from 'react';

import { treatmentTint } from '@clinic/utils/treatment-type';
import type { schemas } from '@clinic/shared';

import { Badge } from '@/components/ui/Badge/Badge';
import { tintStyle } from '@/lib/tintStyle';

interface TreatmentBadgeProps {
  readonly treatmentTypeId: string;
  /** The page's list (archived types included); `undefined` while it loads. The badge fetches nothing. */
  readonly types: readonly schemas.TreatmentTypeResponse[] | undefined;
}

export function TreatmentBadge({
  treatmentTypeId,
  types,
}: TreatmentBadgeProps): JSX.Element | null {
  if (types === undefined) return null;
  const type = types.find((candidate) => candidate.id === treatmentTypeId);
  return (
    <Badge tone="tint" style={tintStyle(treatmentTint(type?.colorHex ?? ''))}>
      {type?.name ?? '—'}
    </Badge>
  );
}
