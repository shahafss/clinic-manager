const HEX_LENGTH = 6;

export type HexInput = { readonly text: string; readonly color: string | null };

/**
 * Cleans what was typed or pasted in the colour code field: strips '#' and every
 * non-hex character, keeps at most 6. `color` is '#' + text only at exactly 6 (case kept).
 */
export function parseHexInput(raw: string): HexInput {
  const text = raw.replace(/[^0-9a-fA-F]/g, '').slice(0, HEX_LENGTH);
  return { text, color: text.length === HEX_LENGTH ? `#${text}` : null };
}
