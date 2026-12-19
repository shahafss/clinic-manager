import type { schemas } from '@clinic/shared';

export type TreatmentTypeFilter = 'all' | 'active' | 'inactive';

export type TreatmentTypeCounts = {
  readonly all: number;
  readonly active: number;
  readonly inactive: number;
};

/** All: active first, then inactive, each in server order; otherwise that state only. */
export function visibleTreatmentTypes(
  types: readonly schemas.TreatmentTypeResponse[],
  filter: TreatmentTypeFilter,
): schemas.TreatmentTypeResponse[] {
  const active = types.filter((type) => type.isActive);
  const inactive = types.filter((type) => !type.isActive);
  if (filter === 'active') return active;
  if (filter === 'inactive') return inactive;
  return [...active, ...inactive];
}

export function treatmentTypeCounts(
  types: readonly schemas.TreatmentTypeResponse[],
): TreatmentTypeCounts {
  const active = types.filter((type) => type.isActive).length;
  return { all: types.length, active, inactive: types.length - active };
}
