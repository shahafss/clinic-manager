import { sanitizeFileName } from './sanitizeFileName';

describe('sanitizeFileName', () => {
  it('keeps a clean file name unchanged', () => {
    expect(sanitizeFileName('referral.pdf')).toBe('referral.pdf');
  });

  it('strips directory components to prevent path traversal', () => {
    expect(sanitizeFileName('../../etc/passwd')).toBe('passwd');
    expect(sanitizeFileName('C:\\Users\\x\\scan.png')).toBe('scan.png');
  });

  it('replaces unsafe characters and spaces with underscores', () => {
    expect(sanitizeFileName('patient notes (2026).pdf')).toBe('patient_notes__2026_.pdf');
  });

  it('removes leading dots', () => {
    expect(sanitizeFileName('...hidden.txt')).toBe('hidden.txt');
  });

  it('falls back to "file" for an empty name', () => {
    expect(sanitizeFileName('   ')).toBe('file');
  });

  it('caps the length at 128 characters', () => {
    const result = sanitizeFileName(`${'a'.repeat(300)}.pdf`);
    expect(result.length).toBe(128);
  });
});
