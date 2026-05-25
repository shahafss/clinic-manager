'use client';

import { schemas } from '@clinic/shared';
import { useQuery, type UseQueryResult } from '@tanstack/react-query';

import { fetchWithAuth } from '@/lib/dashboard-api';

/**
 * Mints a fresh 60-second presigned GET URL for an attachment, intended for
 * the secure inline-viewer modal (M6.1).
 *
 * PHI-specific configuration vs the generic React Query defaults:
 *
 * - `gcTime: 0`, `staleTime: 0` — never cache the URL. Once the modal closes,
 *   the URL is gone from React Query too; the next View click hits the API
 *   again (which writes a fresh audit row, the desired behavior).
 * - `retry: false` — a failed audit on the server returns 5xx; we MUST surface
 *   it instead of silently re-triggering. (Audit failures are rare but PHI
 *   compliance demands they're loud.)
 * - `enabled` — gated by the caller so the request only fires when the modal
 *   actually mounts, never on hover or layout passes.
 */
export function useAttachmentViewUrl(
  patientId: string,
  attachmentId: string,
  enabled: boolean,
): UseQueryResult<schemas.AttachmentViewUrlResponse> {
  return useQuery({
    queryKey: ['patients', 'attachments', patientId, attachmentId, 'view-url'],
    queryFn: () =>
      fetchWithAuth<schemas.AttachmentViewUrlResponse>(
        `/patients/${patientId}/attachments/${attachmentId}/view-url`,
      ),
    enabled,
    gcTime: 0,
    staleTime: 0,
    retry: false,
  });
}
