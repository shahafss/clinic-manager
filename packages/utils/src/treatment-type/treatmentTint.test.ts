import { normalizeHex, swatchIndexOf, TREATMENT_SWATCHES, treatmentTint } from './treatmentTint';

const SWATCHES: ReadonlyArray<readonly [string, string, string]> = [
  ['#0c5a4b', '#d9f2e9', '#0c5a4b'],
  ['#1b4b86', '#ddeafb', '#1b4b86'],
  ['#4a2f9e', '#e8e1fb', '#4a2f9e'],
  ['#7f4708', '#fbebd2', '#7f4708'],
  ['#8e1f4f', '#fbe1ec', '#8e1f4f'],
  ['#0a5560', '#d9f0f2', '#0a5560'],
  ['#8a3319', '#fce4dc', '#8a3319'],
  ['#3a4350', '#eceef1', '#3a4350'],
];

const NEUTRAL = { background: '#eceef1', foreground: '#3a4350' };

function channelLuminance(hex: string, start: number): number {
  const channel = parseInt(hex.slice(start, start + 2), 16) / 255;
  return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
}

function luminance(hex: string): number {
  return (
    0.2126 * channelLuminance(hex, 1) +
    0.7152 * channelLuminance(hex, 3) +
    0.0722 * channelLuminance(hex, 5)
  );
}

function contrast(a: string, b: string): number {
  const first = luminance(a);
  const second = luminance(b);
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
}

function hex2(value: number): string {
  return value.toString(16).padStart(2, '0');
}

describe('treatmentTint', () => {
  it.each(SWATCHES)('returns the fixed pair for swatch %s', (saved, background, foreground) => {
    expect(treatmentTint(saved)).toEqual({ background, foreground });
  });

  it('accepts upper-case swatch codes', () => {
    expect(treatmentTint('#0C5A4B')).toEqual({ background: '#d9f2e9', foreground: '#0c5a4b' });
  });

  it('accepts short #rgb codes in any case', () => {
    expect(treatmentTint('#fff')).toEqual(treatmentTint('#ffffff'));
    expect(treatmentTint('#F0A')).toEqual(treatmentTint('#ff00aa'));
  });

  it('mixes a non-swatch colour per channel', () => {
    expect(treatmentTint('#ffffff')).toEqual({ background: '#ffffff', foreground: '#736d75' });
    expect(treatmentTint('#000000')).toEqual({ background: '#d6d6d6', foreground: '#120c14' });
  });

  it.each(['', '   ', 'red', '#12', '#12345', '#1234567', '#gggggg', '0c5a4b', '#0c5a4b '])(
    'returns the neutral pair for %j',
    (value) => {
      expect(treatmentTint(value)).toEqual(NEUTRAL);
    },
  );

  it('keeps text-to-background contrast at 4.5:1 or more over the sRGB cube', () => {
    const worst = { ratio: Infinity, color: '' };
    for (let r = 0; r <= 255; r += 15) {
      for (let g = 0; g <= 255; g += 15) {
        for (let b = 0; b <= 255; b += 15) {
          const color = `#${hex2(r)}${hex2(g)}${hex2(b)}`;
          const tint = treatmentTint(color);
          const ratio = contrast(tint.foreground, tint.background);
          if (ratio < worst.ratio) {
            worst.ratio = ratio;
            worst.color = color;
          }
          expect(ratio).toBeGreaterThanOrEqual(4.5);
        }
      }
    }
    expect(worst.ratio).toBeGreaterThanOrEqual(4.5);
  });

  it.each(['#ffffff', '#ffff00', '#000000'])('keeps 4.5:1 for the named worst case %s', (color) => {
    const tint = treatmentTint(color);
    expect(contrast(tint.foreground, tint.background)).toBeGreaterThanOrEqual(4.5);
  });
});

describe('normalizeHex', () => {
  it('lower-cases a six-digit code', () => {
    expect(normalizeHex('#0C5A4B')).toBe('#0c5a4b');
    expect(normalizeHex('#0c5a4b')).toBe('#0c5a4b');
  });

  it('expands #rgb to #rrggbb', () => {
    expect(normalizeHex('#F0a')).toBe('#ff00aa');
    expect(normalizeHex('#fff')).toBe('#ffffff');
  });

  it.each(['', 'red', '#12', '#12345', '#1234567', '#gggggg', '0c5a4b', ' #0c5a4b'])(
    'returns null for %j',
    (value) => {
      expect(normalizeHex(value)).toBeNull();
    },
  );
});

describe('swatchIndexOf', () => {
  it.each(SWATCHES.map(([saved], index) => [saved, index] as const))(
    'swatch %s is index %i',
    (saved, index) => {
      expect(swatchIndexOf(saved)).toBe(index);
    },
  );

  it('ignores case', () => {
    expect(swatchIndexOf('#1B4B86')).toBe(1);
  });

  it('a short #rgb code that is no swatch is -1', () => {
    expect(swatchIndexOf('#fff')).toBe(-1);
  });

  it('a custom colour is -1', () => {
    expect(swatchIndexOf('#123456')).toBe(-1);
  });

  it('invalid and empty values are -1', () => {
    expect(swatchIndexOf('')).toBe(-1);
    expect(swatchIndexOf('nope')).toBe(-1);
    expect(swatchIndexOf('#12')).toBe(-1);
  });

  it('the eight swatches are unchanged', () => {
    expect(TREATMENT_SWATCHES).toEqual(SWATCHES.map(([saved]) => saved));
  });
});
