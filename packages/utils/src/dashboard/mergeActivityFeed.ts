import type { schemas } from '@clinic/shared';

type ActivityItem = schemas.ActivityItem;

/**
 * Merges two arrays of activity items (patient additions and SOAP note
 * creations) into a single newest-first list, capped at `limit`. Items with
 * equal `occurredAt` retain their original relative order (stable sort).
 */
export function mergeActivityFeed(
  patientItems: ActivityItem[],
  soapItems: ActivityItem[],
  limit: number,
): ActivityItem[] {
  const merged = [...patientItems, ...soapItems];
  merged.sort((a, b) => {
    const diff = new Date(b.occurredAt).getTime() - new Date(a.occurredAt).getTime();
    return diff;
  });
  return merged.slice(0, limit);
}
