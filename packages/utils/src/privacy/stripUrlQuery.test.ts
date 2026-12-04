import { stripUrlQuery } from './stripUrlQuery';

describe('stripUrlQuery', () => {
  it('removes the query string from an absolute URL', () => {
    expect(stripUrlQuery('https://app.example.com/patients?q=Dana%20Cohen&page=2')).toBe(
      'https://app.example.com/patients',
    );
  });

  it('removes the query string from a relative path', () => {
    expect(stripUrlQuery('/reset-password?token=abc123')).toBe('/reset-password');
  });

  it('removes a fragment', () => {
    expect(stripUrlQuery('/patients/1#documents')).toBe('/patients/1');
  });

  it('removes a query string followed by a fragment', () => {
    expect(stripUrlQuery('/patients?q=Dana#top')).toBe('/patients');
  });

  it('removes a fragment that contains a question mark', () => {
    expect(stripUrlQuery('/patients#section?q=Dana')).toBe('/patients');
  });

  it('removes an empty query string', () => {
    expect(stripUrlQuery('/patients?')).toBe('/patients');
  });

  it('returns a URL without a query string or fragment unchanged', () => {
    expect(stripUrlQuery('https://app.example.com/api/patients/1')).toBe(
      'https://app.example.com/api/patients/1',
    );
  });

  it('returns an empty string unchanged', () => {
    expect(stripUrlQuery('')).toBe('');
  });

  it('returns an empty string when the input is only a query string', () => {
    expect(stripUrlQuery('?q=Dana')).toBe('');
  });
});
