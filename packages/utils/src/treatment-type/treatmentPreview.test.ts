import { treatmentPreviewItem, type TreatmentPreviewInput } from './treatmentPreview';

const MS_PER_MINUTE = 60_000;

function input(overrides: Partial<TreatmentPreviewInput> = {}): TreatmentPreviewInput {
  return {
    name: 'Massage',
    duration: '45',
    colorHex: '#0c5a4b',
    patientLabel: 'Patient',
    treatmentPlaceholder: 'Treatment',
    day: new Date(2026, 5, 15, 8, 30),
    ...overrides,
  };
}

describe('treatmentPreviewItem', () => {
  it('starts at 12:15 local on the given day', () => {
    const start = new Date(treatmentPreviewItem(input()).start);
    expect([start.getFullYear(), start.getMonth(), start.getDate()]).toEqual([2026, 5, 15]);
    expect([start.getHours(), start.getMinutes()]).toEqual([12, 15]);
  });

  it('ends after the typed duration', () => {
    const item = treatmentPreviewItem(input({ duration: '45' }));
    expect(item.durationMin).toBe(45);
    const end = new Date(item.end);
    expect([end.getHours(), end.getMinutes()]).toEqual([13, 0]);
  });

  it('a 135-minute duration ends at 14:30', () => {
    const item = treatmentPreviewItem(input({ duration: '135' }));
    expect(item.durationMin).toBe(135);
    const end = new Date(item.end);
    expect([end.getHours(), end.getMinutes()]).toEqual([14, 30]);
  });

  it('a duration of 0 ends where it starts', () => {
    const item = treatmentPreviewItem(input({ duration: '0' }));
    expect(item.durationMin).toBe(0);
    expect(item.end).toBe(item.start);
  });

  it('an empty or invalid duration previews as 0', () => {
    for (const duration of ['', 'abc', '1.5', '-5']) {
      const item = treatmentPreviewItem(input({ duration }));
      expect(item.durationMin).toBe(0);
      expect(item.end).toBe(item.start);
    }
  });

  it('a very long number previews as 0', () => {
    const item = treatmentPreviewItem(input({ duration: '9'.repeat(30) }));
    expect(item.durationMin).toBe(0);
  });

  it('end minus start equals the duration in minutes', () => {
    const item = treatmentPreviewItem(input({ duration: '20' }));
    expect(new Date(item.end).getTime() - new Date(item.start).getTime()).toBe(20 * MS_PER_MINUTE);
  });

  it('uses the trimmed name, or the placeholder when empty or spaces-only', () => {
    expect(treatmentPreviewItem(input({ name: '  Massage ' })).treatmentName).toBe('Massage');
    expect(treatmentPreviewItem(input({ name: '' })).treatmentName).toBe('Treatment');
    expect(treatmentPreviewItem(input({ name: '   ' })).treatmentName).toBe('Treatment');
  });

  it('carries the colour, patient label, id and a confirmed, not cancelled status', () => {
    const item = treatmentPreviewItem(input({ colorHex: '#1b4b86', patientLabel: 'Someone' }));
    expect(item).toMatchObject({
      id: 'preview',
      colorHex: '#1b4b86',
      patientName: 'Someone',
      status: 'CONFIRMED',
      isCancelled: false,
    });
  });
});
