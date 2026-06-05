/**
 * Splits a stored `fullName` into `{ firstName, lastName }` for API responses
 * that need separate first/last fields (e.g. agenda items). The split is
 * locale-agnostic: first whitespace-delimited token → firstName, remainder →
 * lastName. Single-token names set lastName to ''.
 */
export function splitFullName(fullName: string): { firstName: string; lastName: string } {
  const normalized = fullName.trim().replace(/\s+/g, ' ');
  const spaceIndex = normalized.indexOf(' ');
  if (spaceIndex === -1) {
    return { firstName: normalized, lastName: '' };
  }
  return {
    firstName: normalized.slice(0, spaceIndex),
    lastName: normalized.slice(spaceIndex + 1),
  };
}
