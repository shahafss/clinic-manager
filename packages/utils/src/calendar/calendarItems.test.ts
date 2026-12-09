import { toCalendarItems } from './calendarItems';

import type { schemas } from '@clinic/shared';

const makeAppointment = (
  overrides: Partial<schemas.AppointmentResponse> = {},
): schemas.AppointmentResponse => ({
  id: 'a1',
  clinicId: 'c1',
  practitionerId: 'p1',
  patientId: 'pt1',
  treatmentTypeId: 'tt1',
  startsAt: '2026-06-11T09:00:00',
  endsAt: '2026-06-11T09:45:00',
  status: 'SCHEDULED',
  notes: null,
  recurrenceRuleId: null,
  createdAt: '2026-06-01T00:00:00.000Z',
  updatedAt: '2026-06-01T00:00:00.000Z',
  patientName: 'Dana Levi',
  ...overrides,
});

const makeType = (
  overrides: Partial<schemas.TreatmentTypeResponse> = {},
): schemas.TreatmentTypeResponse => ({
  id: 'tt1',
  clinicId: 'c1',
  name: 'Massage',
  defaultDurationMin: 45,
  colorHex: '#8B2252',
  defaultPriceCents: null,
  isActive: true,
  createdAt: '2026-06-01T00:00:00.000Z',
  updatedAt: '2026-06-01T00:00:00.000Z',
  ...overrides,
});

describe('toCalendarItems', () => {
  it('maps an appointment and its treatment type to a display item', () => {
    expect(toCalendarItems([makeAppointment()], [makeType()])).toEqual([
      {
        id: 'a1',
        start: '2026-06-11T09:00:00',
        end: '2026-06-11T09:45:00',
        durationMin: 45,
        patientName: 'Dana Levi',
        treatmentName: 'Massage',
        colorHex: '#8B2252',
        status: 'SCHEDULED',
        isCancelled: false,
      },
    ]);
  });

  it('returns an empty list for no appointments', () => {
    expect(toCalendarItems([], [makeType()])).toEqual([]);
  });

  it('keeps the order of the appointments', () => {
    const items = toCalendarItems(
      [makeAppointment({ id: 'b' }), makeAppointment({ id: 'a' })],
      [makeType()],
    );
    expect(items.map((item) => item.id)).toEqual(['b', 'a']);
  });

  it('uses a dash when the patient name is missing', () => {
    const [item] = toCalendarItems([makeAppointment({ patientName: undefined })], [makeType()]);
    expect(item?.patientName).toBe('—');
  });

  it('uses an empty name and colour when the treatment type is unknown', () => {
    const [item] = toCalendarItems([makeAppointment({ treatmentTypeId: 'missing' })], [makeType()]);
    expect(item?.treatmentName).toBe('');
    expect(item?.colorHex).toBe('');
  });

  it('picks the matching type among several', () => {
    const types = [
      makeType({ id: 'x', name: 'Other', colorHex: '#000000' }),
      makeType({ id: 'tt1', name: 'Facial', colorHex: '#112233' }),
    ];
    const [item] = toCalendarItems([makeAppointment()], types);
    expect(item?.treatmentName).toBe('Facial');
    expect(item?.colorHex).toBe('#112233');
  });

  it('computes the duration from start and end for an appointment crossing midnight', () => {
    const [item] = toCalendarItems(
      [makeAppointment({ startsAt: '2026-06-11T23:30:00', endsAt: '2026-06-12T00:15:00' })],
      [makeType()],
    );
    expect(item?.durationMin).toBe(45);
  });

  it('marks only CANCELLED appointments as cancelled', () => {
    const items = toCalendarItems(
      [
        makeAppointment({ id: '1', status: 'CANCELLED' }),
        makeAppointment({ id: '2', status: 'NO_SHOW' }),
        makeAppointment({ id: '3', status: 'COMPLETED' }),
      ],
      [makeType()],
    );
    expect(items.map((item) => item.isCancelled)).toEqual([true, false, false]);
    expect(items[0]?.status).toBe('CANCELLED');
  });
});
