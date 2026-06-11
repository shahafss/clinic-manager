/**
 * Returns a CSS `color-mix` string that tints a treatment hex color over the
 * surface token. Defaults to 15% (the event-block fill); pass a higher percent
 * (e.g. 38) for the slightly more saturated event-block border.
 * Returns the solid color unchanged for the accent stripe.
 */
export function tintTreatmentColor(hex: string, percent = 15): string {
  if (!hex || hex.trim() === '') return 'transparent';
  const normalized = hex.startsWith('#') ? hex : `#${hex}`;
  return `color-mix(in srgb, ${normalized} ${percent}%, var(--surface))`;
}

/** Pass-through: returns the solid hex for the accent stripe. */
export function solidTreatmentColor(hex: string): string {
  if (!hex || hex.trim() === '') return 'transparent';
  return hex.startsWith('#') ? hex : `#${hex}`;
}

/**
 * Returns a CSS `color-mix` string that darkens a treatment hex toward the ink
 * token — used for the event-block subtitle so the treatment text reads as a
 * muted, on-brand version of its own color (prototype `ink(c, 62)`).
 */
export function inkTreatmentColor(hex: string, percent = 62): string {
  if (!hex || hex.trim() === '') return 'var(--ink-2)';
  const normalized = hex.startsWith('#') ? hex : `#${hex}`;
  return `color-mix(in srgb, ${normalized} ${percent}%, var(--ink))`;
}
