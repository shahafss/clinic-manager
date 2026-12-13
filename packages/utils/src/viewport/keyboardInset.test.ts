import { keyboardInset } from './keyboardInset';

describe('keyboardInset', () => {
  it('is 0 with no keyboard', () => {
    expect(keyboardInset(800, 800, 0)).toBe(0);
  });

  it('is the covered height when the keyboard is open', () => {
    expect(keyboardInset(800, 500, 0)).toBe(300);
  });

  it('subtracts the visual viewport offsetTop when it is scrolled', () => {
    expect(keyboardInset(800, 500, 120)).toBe(180);
  });

  it('is 0 when the layout already resized (visual equals layout)', () => {
    expect(keyboardInset(500, 500, 0)).toBe(0);
  });

  it('rounds fractional values to the nearest pixel', () => {
    expect(keyboardInset(800, 500.4, 0)).toBe(300);
    expect(keyboardInset(800, 499.6, 0)).toBe(300);
    expect(keyboardInset(800, 500.5, 0)).toBe(300);
  });

  it('never returns a negative number', () => {
    expect(keyboardInset(800, 900, 0)).toBe(0);
    expect(keyboardInset(800, 700, 200)).toBe(0);
  });

  it('never returns -0', () => {
    expect(Object.is(keyboardInset(800, 800.2, 0), 0)).toBe(true);
  });
});
