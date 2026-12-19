import { parseHexInput } from './hexInput';

describe('parseHexInput', () => {
  it('strips the # and gives the colour at exactly six digits', () => {
    expect(parseHexInput('#0c5a4b')).toEqual({ text: '0c5a4b', color: '#0c5a4b' });
  });

  it('accepts six digits without #', () => {
    expect(parseHexInput('0c5a4b')).toEqual({ text: '0c5a4b', color: '#0c5a4b' });
  });

  it('keeps capitals as typed', () => {
    expect(parseHexInput('#ABCDEF')).toEqual({ text: 'ABCDEF', color: '#ABCDEF' });
  });

  it('drops invalid characters', () => {
    expect(parseHexInput('#0g c5!a4-b')).toEqual({ text: '0c5a4b', color: '#0c5a4b' });
  });

  it('cuts anything longer than six', () => {
    expect(parseHexInput('#0c5a4bff')).toEqual({ text: '0c5a4b', color: '#0c5a4b' });
  });

  it('a partial code has no colour yet', () => {
    expect(parseHexInput('#0c5')).toEqual({ text: '0c5', color: null });
    expect(parseHexInput('12345')).toEqual({ text: '12345', color: null });
  });

  it('empty and all-invalid input has empty text and no colour', () => {
    expect(parseHexInput('')).toEqual({ text: '', color: null });
    expect(parseHexInput('#xyz')).toEqual({ text: '', color: null });
  });
});
