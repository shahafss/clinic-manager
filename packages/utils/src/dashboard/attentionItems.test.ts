import { attentionItems } from './attentionItems';

import type { schemas } from '@clinic/shared';

const patient = { id: 'p1', fullName: 'Dana Levi' };

const unconfirmed = (id: string): schemas.ActionItem => ({
  type: 'unconfirmed_appointment',
  appointmentId: id,
  startsAt: '2026-06-15T10:00:00.000Z',
  patient,
});
const missingNote = (id: string): schemas.ActionItem => ({
  type: 'missing_soap_note',
  appointmentId: id,
  endedAt: '2026-06-14T10:00:00.000Z',
  patient,
});
const reminderFailed = (id: string): schemas.ActionItem => ({
  type: 'reminder_failed',
  appointmentId: id,
  startsAt: '2026-06-15T10:00:00.000Z',
  patient,
});

describe('attentionItems', () => {
  it('keeps unconfirmed appointments and missing summaries and drops reminder_failed', () => {
    const result = attentionItems([unconfirmed('a'), reminderFailed('b'), missingNote('c')]);
    expect(result.map((i) => i.appointmentId)).toEqual(['a', 'c']);
  });

  it("keeps the server's order", () => {
    const result = attentionItems([
      unconfirmed('a'),
      missingNote('b'),
      reminderFailed('x'),
      unconfirmed('c'),
      missingNote('d'),
    ]);
    expect(result.map((i) => i.appointmentId)).toEqual(['a', 'b', 'c', 'd']);
  });

  it('its length is the badge count (reminder_failed not counted)', () => {
    expect(
      attentionItems([unconfirmed('a'), reminderFailed('b'), reminderFailed('c')]),
    ).toHaveLength(1);
  });

  it('returns an empty list for empty input and when only reminder_failed is present', () => {
    expect(attentionItems([])).toEqual([]);
    expect(attentionItems([reminderFailed('a')])).toEqual([]);
  });
});
