import { treatmentTypeCounts, visibleTreatmentTypes } from './treatmentTypeList';

import type { schemas } from '@clinic/shared';

function type(id: string, isActive: boolean): schemas.TreatmentTypeResponse {
  return {
    id,
    clinicId: 'c1',
    name: id,
    defaultDurationMin: 45,
    colorHex: '#0c5a4b',
    defaultPriceCents: null,
    isActive,
    createdAt: '2026-06-01T00:00:00.000Z',
    updatedAt: '2026-06-01T00:00:00.000Z',
  };
}

const types = [
  type('a', false),
  type('b', true),
  type('c', false),
  type('d', true),
  type('e', true),
];

describe('visibleTreatmentTypes', () => {
  it('all: active first, then inactive, each in server order', () => {
    expect(visibleTreatmentTypes(types, 'all').map((t) => t.id)).toEqual(['b', 'd', 'e', 'a', 'c']);
  });

  it('active: only active, in server order', () => {
    expect(visibleTreatmentTypes(types, 'active').map((t) => t.id)).toEqual(['b', 'd', 'e']);
  });

  it('inactive: only inactive, in server order', () => {
    expect(visibleTreatmentTypes(types, 'inactive').map((t) => t.id)).toEqual(['a', 'c']);
  });

  it('empty input gives an empty list for every filter', () => {
    expect(visibleTreatmentTypes([], 'all')).toEqual([]);
    expect(visibleTreatmentTypes([], 'active')).toEqual([]);
    expect(visibleTreatmentTypes([], 'inactive')).toEqual([]);
  });

  it('a filter with no match gives an empty list', () => {
    expect(visibleTreatmentTypes([type('a', true)], 'inactive')).toEqual([]);
  });

  it('does not modify the input', () => {
    const input = [type('a', false), type('b', true)];
    visibleTreatmentTypes(input, 'all');
    expect(input.map((t) => t.id)).toEqual(['a', 'b']);
  });
});

describe('treatmentTypeCounts', () => {
  it('counts all, active and inactive', () => {
    expect(treatmentTypeCounts(types)).toEqual({ all: 5, active: 3, inactive: 2 });
  });

  it('empty input is all zeros', () => {
    expect(treatmentTypeCounts([])).toEqual({ all: 0, active: 0, inactive: 0 });
  });

  it('only one state present', () => {
    expect(treatmentTypeCounts([type('a', true), type('b', true)])).toEqual({
      all: 2,
      active: 2,
      inactive: 0,
    });
  });
});
