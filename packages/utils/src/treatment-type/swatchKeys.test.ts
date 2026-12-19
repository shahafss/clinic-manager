import { swatchKeyIndex } from './swatchKeys';

const COUNT = 8;

describe('swatchKeyIndex', () => {
  it('LTR: ArrowRight is next and ArrowLeft is previous', () => {
    expect(swatchKeyIndex(3, 'ArrowRight', 'ltr', COUNT)).toBe(4);
    expect(swatchKeyIndex(3, 'ArrowLeft', 'ltr', COUNT)).toBe(2);
  });

  it('RTL: ArrowRight is previous and ArrowLeft is next', () => {
    expect(swatchKeyIndex(3, 'ArrowRight', 'rtl', COUNT)).toBe(2);
    expect(swatchKeyIndex(3, 'ArrowLeft', 'rtl', COUNT)).toBe(4);
  });

  it('ArrowDown is next and ArrowUp is previous in both directions', () => {
    for (const dir of ['ltr', 'rtl'] as const) {
      expect(swatchKeyIndex(3, 'ArrowDown', dir, COUNT)).toBe(4);
      expect(swatchKeyIndex(3, 'ArrowUp', dir, COUNT)).toBe(2);
    }
  });

  it('wraps from the last to the first and from the first to the last', () => {
    expect(swatchKeyIndex(7, 'ArrowRight', 'ltr', COUNT)).toBe(0);
    expect(swatchKeyIndex(0, 'ArrowLeft', 'ltr', COUNT)).toBe(7);
    expect(swatchKeyIndex(7, 'ArrowDown', 'ltr', COUNT)).toBe(0);
    expect(swatchKeyIndex(0, 'ArrowUp', 'rtl', COUNT)).toBe(7);
    expect(swatchKeyIndex(0, 'ArrowRight', 'rtl', COUNT)).toBe(7);
    expect(swatchKeyIndex(7, 'ArrowLeft', 'rtl', COUNT)).toBe(0);
  });

  it('Home goes to the first and End to the last', () => {
    expect(swatchKeyIndex(4, 'Home', 'ltr', COUNT)).toBe(0);
    expect(swatchKeyIndex(4, 'End', 'rtl', COUNT)).toBe(7);
  });

  it('from -1 (none chosen) any arrow goes to the first', () => {
    for (const key of ['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp']) {
      expect(swatchKeyIndex(-1, key, 'ltr', COUNT)).toBe(0);
      expect(swatchKeyIndex(-1, key, 'rtl', COUNT)).toBe(0);
    }
  });

  it('other keys do nothing', () => {
    for (const key of ['Enter', ' ', 'Tab', 'a', 'PageDown', '']) {
      expect(swatchKeyIndex(3, key, 'ltr', COUNT)).toBeNull();
    }
  });
});
