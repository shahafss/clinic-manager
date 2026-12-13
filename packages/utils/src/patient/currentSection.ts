/** Id of the section the reader is in: last one whose top <= offset; at the bottom the last; none → first. */
export function currentSectionId(
  sections: readonly { readonly id: string; readonly top: number }[],
  offset: number,
  atBottom: boolean,
): string | null {
  const first = sections[0];
  const last = sections[sections.length - 1];
  if (!first || !last) return null;
  if (atBottom) return last.id;
  return sections.reduce((current, s) => (s.top <= offset ? s : current), first).id;
}
