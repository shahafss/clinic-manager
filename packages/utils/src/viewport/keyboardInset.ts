/** Height in px the on-screen keyboard covers: layout viewport minus visual viewport (height and top offset), never below 0. */
export function keyboardInset(
  layoutHeight: number,
  visualHeight: number,
  visualOffsetTop: number,
): number {
  return Math.max(0, Math.round(layoutHeight - visualHeight - visualOffsetTop));
}
