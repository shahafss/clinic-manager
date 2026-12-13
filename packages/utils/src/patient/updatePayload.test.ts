import { patientUpdatePayload, type PatientEditValues } from './updatePayload';

const FULL: PatientEditValues = {
  fullName: 'Dana Levi',
  phone: '058-700-1000',
  email: 'dana@example.com',
  dateOfBirth: '1990-02-28',
  mainComplaint: 'Back pain',
  notes: 'Prefers mornings',
};

describe('patientUpdatePayload', () => {
  it('keeps every field unchanged when all are filled', () => {
    expect(patientUpdatePayload(FULL)).toEqual(FULL);
  });

  it('drops an empty email', () => {
    const payload = patientUpdatePayload({ ...FULL, email: '' });
    expect(payload).not.toHaveProperty('email');
    expect(payload.dateOfBirth).toBe('1990-02-28');
  });

  it('drops an empty date of birth', () => {
    const payload = patientUpdatePayload({ ...FULL, dateOfBirth: '' });
    expect(payload).not.toHaveProperty('dateOfBirth');
    expect(payload.email).toBe('dana@example.com');
  });

  it('drops both when both are empty', () => {
    const payload = patientUpdatePayload({ ...FULL, email: '', dateOfBirth: '' });
    expect(Object.keys(payload).sort()).toEqual(['fullName', 'mainComplaint', 'notes', 'phone']);
  });

  it('keeps empty mainComplaint and notes (they can be cleared)', () => {
    const payload = patientUpdatePayload({ ...FULL, mainComplaint: '', notes: '' });
    expect(payload.mainComplaint).toBe('');
    expect(payload.notes).toBe('');
  });

  it('does not trim or otherwise change values', () => {
    const payload = patientUpdatePayload({ ...FULL, fullName: '  Dana  ', phone: '058 700 1000' });
    expect(payload.fullName).toBe('  Dana  ');
    expect(payload.phone).toBe('058 700 1000');
  });
});
