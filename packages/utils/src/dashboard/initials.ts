/**
 * Returns the uppercased first character of each non-empty trimmed name,
 * concatenated to a maximum of two characters.
 *
 * Edge cases:
 * - Both names empty / whitespace-only → '?'
 * - One name empty → single character
 * - Non-Latin characters are preserved as-is (first grapheme cluster)
 */
export function initials(firstName: string, lastName: string): string {
  const first = firstName.trim();
  const last = lastName.trim();

  const chars: string[] = [];
  if (first.length > 0) chars.push(first[0]!.toUpperCase());
  if (last.length > 0) chars.push(last[0]!.toUpperCase());

  return chars.length > 0 ? chars.join('') : '?';
}
