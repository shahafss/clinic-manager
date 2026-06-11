import { mergeActivityFeed } from './mergeActivityFeed';

import type { schemas } from '@clinic/shared';

type ActivityItem = schemas.ActivityItem;

const patientItem = (id: string, occurredAt: string): ActivityItem => ({
  type: 'patient_added',
  id,
  patientId: id,
  patientName: `Patient ${id}`,
  occurredAt,
});

const soapItem = (id: string, patientId: string, occurredAt: string): ActivityItem => ({
  type: 'soap_note_created',
  id,
  patientId,
  patientName: `Patient ${patientId}`,
  occurredAt,
});

describe('mergeActivityFeed', () => {
  it('returns empty array when both inputs are empty', () => {
    expect(mergeActivityFeed([], [], 10)).toEqual([]);
  });

  it('returns patient items when soap items are empty', () => {
    const patients = [patientItem('p1', '2026-06-05T10:00:00.000Z')];
    expect(mergeActivityFeed(patients, [], 10)).toEqual(patients);
  });

  it('returns soap items when patient items are empty', () => {
    const soaps = [soapItem('s1', 'p1', '2026-06-05T10:00:00.000Z')];
    expect(mergeActivityFeed([], soaps, 10)).toEqual(soaps);
  });

  it('merges and sorts by occurredAt descending', () => {
    const patients = [patientItem('p1', '2026-06-05T08:00:00.000Z')];
    const soaps = [
      soapItem('s1', 'p2', '2026-06-05T10:00:00.000Z'),
      soapItem('s2', 'p3', '2026-06-05T07:00:00.000Z'),
    ];
    const result = mergeActivityFeed(patients, soaps, 10);
    expect(result.map((i) => i.id)).toEqual(['s1', 'p1', 's2']);
  });

  it('truncates result to limit', () => {
    const patients = [
      patientItem('p1', '2026-06-05T10:00:00.000Z'),
      patientItem('p2', '2026-06-05T09:00:00.000Z'),
      patientItem('p3', '2026-06-05T08:00:00.000Z'),
    ];
    expect(mergeActivityFeed(patients, [], 2)).toHaveLength(2);
    expect(mergeActivityFeed(patients, [], 2).map((i) => i.id)).toEqual(['p1', 'p2']);
  });

  it('limit > total returns all items', () => {
    const patients = [patientItem('p1', '2026-06-05T10:00:00.000Z')];
    const soaps = [soapItem('s1', 'p1', '2026-06-05T09:00:00.000Z')];
    expect(mergeActivityFeed(patients, soaps, 25)).toHaveLength(2);
  });

  it('stable sort: items with equal occurredAt retain input order (patients before soaps)', () => {
    const ts = '2026-06-05T10:00:00.000Z';
    const patients = [patientItem('p1', ts)];
    const soaps = [soapItem('s1', 'p2', ts)];
    const result = mergeActivityFeed(patients, soaps, 10);
    // concat order: patients then soaps → p1 before s1 on equal timestamp
    expect(result.map((i) => i.id)).toEqual(['p1', 's1']);
  });
});
