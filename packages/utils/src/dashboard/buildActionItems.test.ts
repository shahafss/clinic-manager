import { buildActionItems } from './buildActionItems';

import type { UnconfirmedRow, MissingSoapRow, ReminderFailedRow } from './buildActionItems';

const t = (isoOrOffset: string | number): Date =>
  typeof isoOrOffset === 'string' ? new Date(isoOrOffset) : new Date(Date.now() + isoOrOffset);

const patient = (id: string) => ({ id, fullName: `Patient ${id}` });

const u = (id: string, startsAt: Date): UnconfirmedRow => ({ id, startsAt, patient: patient(id) });
const m = (id: string, endsAt: Date): MissingSoapRow => ({ id, endsAt, patient: patient(id) });
const r = (id: string, startsAt: Date): ReminderFailedRow => ({
  id,
  startsAt,
  patient: patient(id),
});

describe('buildActionItems', () => {
  it('returns empty array when all inputs are empty', () => {
    expect(buildActionItems([], [], [])).toEqual([]);
  });

  it('preserves discriminated-union type for each category', () => {
    const result = buildActionItems(
      [u('a', t('2026-06-10T10:00:00Z'))],
      [m('b', t('2026-06-09T10:00:00Z'))],
      [r('c', t('2026-06-08T10:00:00Z'))],
    );
    expect(result[0]?.type).toBe('unconfirmed_appointment');
    expect(result[1]?.type).toBe('missing_soap_note');
    expect(result[2]?.type).toBe('reminder_failed');
  });

  it('sorts by urgency: unconfirmed → missing_soap → reminder_failed', () => {
    const result = buildActionItems(
      [u('u1', t('2026-06-10T08:00:00Z'))],
      [m('m1', t('2026-06-10T07:00:00Z'))],
      [r('r1', t('2026-06-10T06:00:00Z'))],
    );
    const types = result.map((i) => i.type);
    expect(types).toEqual(['unconfirmed_appointment', 'missing_soap_note', 'reminder_failed']);
  });

  it('sorts chronologically within the same category (earliest first)', () => {
    const result = buildActionItems(
      [u('u2', t('2026-06-11T09:00:00Z')), u('u1', t('2026-06-10T09:00:00Z'))],
      [],
      [],
    );
    expect(result[0]?.appointmentId).toBe('u1');
    expect(result[1]?.appointmentId).toBe('u2');
  });

  it('sorts missingSoap by endedAt, not startsAt', () => {
    const result = buildActionItems(
      [],
      [m('m2', t('2026-06-09T12:00:00Z')), m('m1', t('2026-06-08T12:00:00Z'))],
      [],
    );
    expect(result[0]?.appointmentId).toBe('m1');
    expect(result[1]?.appointmentId).toBe('m2');
  });

  it('handles partial inputs — one array empty', () => {
    const result = buildActionItems([u('u1', t('2026-06-10T10:00:00Z'))], [], []);
    expect(result).toHaveLength(1);
    expect(result[0]?.type).toBe('unconfirmed_appointment');
  });

  it('serialises startsAt and endedAt as ISO strings', () => {
    const now = new Date('2026-06-14T12:00:00Z');
    const result = buildActionItems([u('u1', now)], [m('m1', now)], []);
    const unconfirmed = result.find((i) => i.type === 'unconfirmed_appointment');
    const missing = result.find((i) => i.type === 'missing_soap_note');
    expect(unconfirmed && 'startsAt' in unconfirmed ? unconfirmed.startsAt : null).toBe(
      now.toISOString(),
    );
    expect(missing && 'endedAt' in missing ? missing.endedAt : null).toBe(now.toISOString());
  });

  it('preserves patient id and fullName', () => {
    const result = buildActionItems([u('p42', t('2026-06-10T10:00:00Z'))], [], []);
    expect(result[0]?.patient).toEqual({ id: 'p42', fullName: 'Patient p42' });
  });
});
