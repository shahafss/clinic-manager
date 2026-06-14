import type { schemas } from '@clinic/shared';

type ActionItem = schemas.ActionItem;

export interface UnconfirmedRow {
  id: string;
  startsAt: Date;
  patient: { id: string; fullName: string };
}

export interface MissingSoapRow {
  id: string;
  endsAt: Date;
  patient: { id: string; fullName: string };
}

export interface ReminderFailedRow {
  id: string;
  startsAt: Date;
  patient: { id: string; fullName: string };
}

const URGENCY: Record<ActionItem['type'], number> = {
  unconfirmed_appointment: 0,
  missing_soap_note: 1,
  reminder_failed: 2,
};

function sortKey(item: ActionItem): string {
  return item.type === 'missing_soap_note' ? item.endedAt : item.startsAt;
}

/**
 * Merges three pre-capped arrays of action-item rows into a single sorted
 * `ActionItem[]` ordered by urgency tier first, then chronologically within
 * each tier. Each array should already be capped at 25 entries by the caller.
 */
export function buildActionItems(
  unconfirmed: UnconfirmedRow[],
  missingSoap: MissingSoapRow[],
  reminderFailed: ReminderFailedRow[],
): ActionItem[] {
  const items: ActionItem[] = [
    ...unconfirmed.map(
      (u): ActionItem => ({
        type: 'unconfirmed_appointment',
        appointmentId: u.id,
        startsAt: u.startsAt.toISOString(),
        patient: u.patient,
      }),
    ),
    ...missingSoap.map(
      (m): ActionItem => ({
        type: 'missing_soap_note',
        appointmentId: m.id,
        endedAt: m.endsAt.toISOString(),
        patient: m.patient,
      }),
    ),
    ...reminderFailed.map(
      (r): ActionItem => ({
        type: 'reminder_failed',
        appointmentId: r.id,
        startsAt: r.startsAt.toISOString(),
        patient: r.patient,
      }),
    ),
  ];

  return items.sort((a, b) => {
    const urgencyDiff = URGENCY[a.type] - URGENCY[b.type];
    if (urgencyDiff !== 0) return urgencyDiff;
    return sortKey(a).localeCompare(sortKey(b));
  });
}
