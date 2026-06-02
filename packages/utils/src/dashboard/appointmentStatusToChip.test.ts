import { appointmentStatusToChip } from './appointmentStatusToChip';

import type { AppointmentStatus } from '../appointment/status';

describe('appointmentStatusToChip', () => {
  it('maps SCHEDULED to neutral tone', () => {
    const result = appointmentStatusToChip('SCHEDULED');
    expect(result.tone).toBe('neutral');
    expect(result.labelKey).toBe('agenda.status.scheduled');
  });

  it('maps CONFIRMED to confirmed tone', () => {
    const result = appointmentStatusToChip('CONFIRMED');
    expect(result.tone).toBe('confirmed');
    expect(result.labelKey).toBe('agenda.status.confirmed');
  });

  it('maps COMPLETED to done tone', () => {
    const result = appointmentStatusToChip('COMPLETED');
    expect(result.tone).toBe('done');
    expect(result.labelKey).toBe('agenda.status.completed');
  });

  it('maps CANCELLED to alert tone', () => {
    const result = appointmentStatusToChip('CANCELLED');
    expect(result.tone).toBe('alert');
    expect(result.labelKey).toBe('agenda.status.cancelled');
  });

  it('maps NO_SHOW to alert tone', () => {
    const result = appointmentStatusToChip('NO_SHOW');
    expect(result.tone).toBe('alert');
    expect(result.labelKey).toBe('agenda.status.noShow');
  });

  it('is a total function — covers every member of AppointmentStatus', () => {
    const statuses: AppointmentStatus[] = [
      'SCHEDULED',
      'CONFIRMED',
      'COMPLETED',
      'CANCELLED',
      'NO_SHOW',
    ];
    statuses.forEach((s) => {
      const result = appointmentStatusToChip(s);
      expect(result).toHaveProperty('tone');
      expect(result).toHaveProperty('labelKey');
      expect(typeof result.tone).toBe('string');
      expect(typeof result.labelKey).toBe('string');
    });
  });
});
