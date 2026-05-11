/**
 * Pattern for matching an inbound WhatsApp reply as a confirmation.
 * Used by `NotificationService.handleIncoming` (M7).
 */
const CONFIRM_TOKENS = [
  '1',
  'yes',
  'y',
  'confirm',
  'confirmed',
  'ok',
  'okay',
  'כן',
  'אישור',
  'מאשר',
  'מאשרת',
] as const;

export function isConfirmReply(body: string): boolean {
  const normalized = body
    .trim()
    .toLowerCase()
    .replace(/[.!?,;:]+$/u, '');
  if (!normalized) return false;
  return CONFIRM_TOKENS.some((token) => token.toLowerCase() === normalized);
}
