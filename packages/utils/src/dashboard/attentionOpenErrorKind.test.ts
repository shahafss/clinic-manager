import { attentionOpenErrorKind } from './attentionOpenErrorKind';

describe('attentionOpenErrorKind', () => {
  it('404 means the appointment is gone', () => {
    expect(attentionOpenErrorKind(404)).toBe('gone');
  });

  it('500 is a failed open', () => {
    expect(attentionOpenErrorKind(500)).toBe('failed');
  });

  it('no status (network failure) is a failed open', () => {
    expect(attentionOpenErrorKind(null)).toBe('failed');
  });

  it('other statuses are a failed open', () => {
    expect(attentionOpenErrorKind(403)).toBe('failed');
    expect(attentionOpenErrorKind(400)).toBe('failed');
  });
});
