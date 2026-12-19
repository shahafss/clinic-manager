import { treatmentTypeSaveErrorKind } from './saveError';

describe('treatmentTypeSaveErrorKind', () => {
  it('409 means the name is taken', () => {
    expect(treatmentTypeSaveErrorKind(409)).toBe('nameTaken');
  });

  it('400 is a failed save', () => {
    expect(treatmentTypeSaveErrorKind(400)).toBe('saveFailed');
  });

  it('500 is a failed save', () => {
    expect(treatmentTypeSaveErrorKind(500)).toBe('saveFailed');
  });

  it('no status (network failure) is a failed save', () => {
    expect(treatmentTypeSaveErrorKind(null)).toBe('saveFailed');
  });
});
