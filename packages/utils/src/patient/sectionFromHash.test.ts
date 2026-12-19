import { sectionFromHash } from './sectionFromHash';

const entries = [
  { id: 'summary', domId: 'patient-section-summary' },
  { id: 'appointments', domId: 'patient-section-appointments' },
  { id: 'notes', domId: 'patient-section-notes' },
  { id: 'herbs', domId: 'patient-section-herbs' },
  { id: 'documents', domId: 'patient-section-documents' },
  { id: 'receipts', domId: 'patient-section-receipts' },
] as const;

describe('sectionFromHash', () => {
  it.each(entries)('finds the $id section from its DOM id', ({ id, domId }) => {
    expect(sectionFromHash(`#${domId}`, entries)).toBe(id);
  });

  it('an unknown section is null', () => {
    expect(sectionFromHash('#patient-section-unknown', entries)).toBeNull();
    expect(sectionFromHash('#something-else', entries)).toBeNull();
  });

  it('an empty hash is null', () => {
    expect(sectionFromHash('', entries)).toBeNull();
  });

  it('a lone # is null', () => {
    expect(sectionFromHash('#', entries)).toBeNull();
  });

  it('a hash without # is null', () => {
    expect(sectionFromHash('patient-section-appointments', entries)).toBeNull();
  });

  it('matches exactly, not by prefix or case', () => {
    expect(sectionFromHash('#patient-section-app', entries)).toBeNull();
    expect(sectionFromHash('#Patient-Section-Appointments', entries)).toBeNull();
  });

  it('no entries is null', () => {
    expect(sectionFromHash('#patient-section-notes', [])).toBeNull();
  });
});
