export interface TreatmentTint {
  readonly background: string; // '#rrggbb'
  readonly foreground: string; // '#rrggbb'
}

/**
 * The eight saved swatch colours (the `-fg` values), in tint order 1–8. The tint pairs equal
 * `--pc-tint-1…8-bg/-fg` in apps/web/src/styles/design-system/plum-crimson.css: keep both
 * files in step.
 */
export const TREATMENT_SWATCHES = [
  '#0c5a4b',
  '#1b4b86',
  '#4a2f9e',
  '#7f4708',
  '#8e1f4f',
  '#0a5560',
  '#8a3319',
  '#3a4350',
] as const;

const SWATCH_BACKGROUNDS: Readonly<Record<(typeof TREATMENT_SWATCHES)[number], string>> = {
  '#0c5a4b': '#d9f2e9',
  '#1b4b86': '#ddeafb',
  '#4a2f9e': '#e8e1fb',
  '#7f4708': '#fbebd2',
  '#8e1f4f': '#fbe1ec',
  '#0a5560': '#d9f0f2',
  '#8a3319': '#fce4dc',
  '#3a4350': '#eceef1',
};

/** The eight picker swatches, keyed by the saved colour (the `-fg` value). */
const SWATCH_TINTS: Readonly<Record<string, TreatmentTint>> = Object.fromEntries(
  TREATMENT_SWATCHES.map((foreground): [string, TreatmentTint] => [
    foreground,
    { background: SWATCH_BACKGROUNDS[foreground], foreground },
  ]),
);

/** Tint 8, the neutral pair; also the result for an empty or invalid colour. */
const NEUTRAL_TINT: TreatmentTint = { background: '#eceef1', foreground: '#3a4350' };

const HEX_PATTERN = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;
const BACKGROUND_SHARE = 0.16; // colour share mixed into white
const FOREGROUND_SHARE = 0.38; // colour share mixed into the dark ink
type Channels = readonly [number, number, number];

const WHITE: Channels = [255, 255, 255];
const DARK_INK: Channels = [0x1d, 0x14, 0x20]; // #1d1420

/** '#rgb' / '#rrggbb' (any case) to a lower-case '#rrggbb'; null when not a hex colour. */
export function normalizeHex(value: string): string | null {
  if (!HEX_PATTERN.test(value)) return null;
  const digits = value.slice(1).toLowerCase();
  const full =
    digits.length === 3
      ? digits
          .split('')
          .map((digit) => digit + digit)
          .join('')
      : digits;
  return `#${full}`;
}

function toChannels(hex: string): Channels {
  return [
    parseInt(hex.slice(1, 3), 16),
    parseInt(hex.slice(3, 5), 16),
    parseInt(hex.slice(5, 7), 16),
  ];
}

function mixChannel(channel: number, base: number, share: number): string {
  return Math.round(channel * share + base * (1 - share))
    .toString(16)
    .padStart(2, '0');
}

/** Mixes `share` of the colour into `base`, per sRGB channel. */
function mix(channels: Channels, base: Channels, share: number): string {
  const [r, g, b] = channels;
  const [baseR, baseG, baseB] = base;
  return `#${mixChannel(r, baseR, share)}${mixChannel(g, baseG, share)}${mixChannel(b, baseB, share)}`;
}

/**
 * How a treatment-type colour is shown: a soft tint as background with dark text of the
 * same hue. A swatch colour returns its fixed pair; any other valid colour is mixed
 * (background 16% colour + 84% white, text 38% colour + 62% #1d1420), which keeps the
 * text-to-background contrast at 5.0:1 or more; an empty or invalid value returns the
 * neutral pair.
 */
export function treatmentTint(colorHex: string): TreatmentTint {
  const hex = normalizeHex(colorHex);
  if (hex === null) return NEUTRAL_TINT;
  const swatch = SWATCH_TINTS[hex];
  if (swatch !== undefined) return swatch;
  const channels = toChannels(hex);
  return {
    background: mix(channels, WHITE, BACKGROUND_SHARE),
    foreground: mix(channels, DARK_INK, FOREGROUND_SHARE),
  };
}

/** Index 0–7 of the swatch a colour equals (case-insensitive, '#rgb' expanded); -1 otherwise. */
export function swatchIndexOf(colorHex: string): number {
  const hex = normalizeHex(colorHex);
  if (hex === null) return -1;
  return TREATMENT_SWATCHES.findIndex((swatch) => swatch === hex);
}
