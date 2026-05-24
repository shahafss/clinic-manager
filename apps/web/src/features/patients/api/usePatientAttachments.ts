'use client';

import { schemas } from '@clinic/shared';
import { useQuery, type UseQueryResult } from '@tanstack/react-query';

import { fetchWithAuth } from '@/lib/dashboard-api';

export function usePatientAttachments(
  patientId: string,
): UseQueryResult<schemas.AttachmentResponse[]> {
  return useQuery({
    queryKey: ['patients', 'attachments', patientId],
    queryFn: () =>
      fetchWithAuth<schemas.AttachmentResponse[]>(`/patients/${patientId}/attachments`),
    enabled: patientId.length > 0,
  });
}
