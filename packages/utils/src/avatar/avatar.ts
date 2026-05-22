export const AVATAR_COLOR_VARIANTS = ['mint', 'lavender', 'peach', 'blush', 'sky', 'sage'] as const;

export type AvatarColorVariant = (typeof AVATAR_COLOR_VARIANTS)[number];

/**
 * Returns the uppercased first character of a trimmed email, or '?' when the
 * email is empty/blank.
 */
export function getEmailInitial(email: string): string {
  const trimmed = email.trim();
  if (trimmed.length === 0) return '?';
  return trimmed[0]!.toUpperCase();
}

/**
 * Deterministically maps an email string to one of the exported
 * AvatarColorVariant values using a simple sum-of-char-codes hash.
 */
export function pickAvatarColorVariant(email: string): AvatarColorVariant {
  let hash = 0;
  for (let i = 0; i < email.length; i++) {
    hash += email.charCodeAt(i);
  }
  return AVATAR_COLOR_VARIANTS[hash % AVATAR_COLOR_VARIANTS.length]!;
}
