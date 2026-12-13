import { currentSectionId } from './currentSection';

const SECTIONS = [
  { id: 'details', top: 0 },
  { id: 'appointments', top: 400 },
  { id: 'notes', top: 900 },
  { id: 'documents', top: 1500 },
];

describe('currentSectionId', () => {
  it('returns null for no sections', () => {
    expect(currentSectionId([], 100, false)).toBeNull();
    expect(currentSectionId([], 100, true)).toBeNull();
  });

  it('returns the only section', () => {
    expect(currentSectionId([{ id: 'only', top: 50 }], 0, false)).toBe('only');
  });

  it('returns the first section when the offset is above the first top', () => {
    expect(
      currentSectionId(
        [
          { id: 'a', top: 100 },
          { id: 'b', top: 500 },
        ],
        20,
        false,
      ),
    ).toBe('a');
    expect(currentSectionId(SECTIONS, -10, false)).toBe('details');
  });

  it('returns the section containing the offset (between two tops)', () => {
    expect(currentSectionId(SECTIONS, 650, false)).toBe('appointments');
    expect(currentSectionId(SECTIONS, 1200, false)).toBe('notes');
  });

  it('returns a section when the offset equals its top exactly', () => {
    expect(currentSectionId(SECTIONS, 400, false)).toBe('appointments');
    expect(currentSectionId(SECTIONS, 1500, false)).toBe('documents');
  });

  it('stays on the previous section one pixel before a top', () => {
    expect(currentSectionId(SECTIONS, 399, false)).toBe('details');
  });

  it('returns the last section for an offset far below it', () => {
    expect(currentSectionId(SECTIONS, 99999, false)).toBe('documents');
  });

  it('returns the last section at the bottom regardless of offset', () => {
    expect(currentSectionId(SECTIONS, 0, true)).toBe('documents');
    expect(currentSectionId(SECTIONS, 650, true)).toBe('documents');
  });
});
