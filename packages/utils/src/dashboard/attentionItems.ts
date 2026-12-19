import type { schemas } from '@clinic/shared';

export type AttentionItem = Extract<
  schemas.ActionItem,
  { type: 'unconfirmed_appointment' | 'missing_soap_note' }
>;

function isAttentionItem(item: schemas.ActionItem): item is AttentionItem {
  return item.type === 'unconfirmed_appointment' || item.type === 'missing_soap_note';
}

/**
 * Keeps the two kinds the dashboard shows, in the server's order; drops
 * `reminder_failed`. Its length is the "needs attention" badge.
 */
export function attentionItems(items: readonly schemas.ActionItem[]): AttentionItem[] {
  return items.filter(isAttentionItem);
}
