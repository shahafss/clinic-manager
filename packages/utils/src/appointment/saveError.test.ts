import { classifyAppointmentSaveError } from './saveError';

describe('classifyAppointmentSaveError', () => {
  it('classifies the single-appointment overlap message as overlap', () => {
    expect(
      classifyAppointmentSaveError({
        status: 409,
        message: 'This time slot overlaps an existing appointment',
      }),
    ).toEqual({ kind: 'overlap' });
  });

  it('classifies the series overlap message and keeps the clash time', () => {
    expect(
      classifyAppointmentSaveError({
        status: 409,
        message: 'Recurring series overlaps an existing appointment on 2026-07-02T09:00:00.000Z',
      }),
    ).toEqual({ kind: 'seriesOverlap', clashAt: '2026-07-02T09:00:00.000Z' });
  });

  it('classifies a 409 "Resource already exists" as other', () => {
    expect(
      classifyAppointmentSaveError({ status: 409, message: 'Resource already exists' }),
    ).toEqual({ kind: 'other' });
  });

  it('classifies a 500 as other, even with an overlap message', () => {
    expect(classifyAppointmentSaveError({ status: 500, message: 'Internal server error' })).toEqual(
      {
        kind: 'other',
      },
    );
    expect(
      classifyAppointmentSaveError({
        status: 500,
        message: 'This time slot overlaps an existing appointment',
      }),
    ).toEqual({ kind: 'other' });
  });

  it('classifies a null status and message as other', () => {
    expect(classifyAppointmentSaveError({ status: null, message: null })).toEqual({
      kind: 'other',
    });
  });

  it('classifies a 409 with a null message as other', () => {
    expect(classifyAppointmentSaveError({ status: 409, message: null })).toEqual({ kind: 'other' });
  });
});
