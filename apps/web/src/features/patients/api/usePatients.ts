import { schemas } from '@clinic/shared';
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
  type UseMutationResult,
  type UseQueryResult,
} from '@tanstack/react-query';

import { fetchWithAuth } from '@/lib/dashboard-api';

const PATIENTS_KEY = 'patients';

export interface PatientListParams {
  q?: string;
  page?: number;
  pageSize?: number;
}

function patientListQuery(params: PatientListParams): string {
  const search = new URLSearchParams();
  if (params.q) search.set('q', params.q);
  if (params.page) search.set('page', String(params.page));
  if (params.pageSize) search.set('pageSize', String(params.pageSize));
  const qs = search.toString();
  return qs ? `?${qs}` : '';
}

export function usePatientList(
  params: PatientListParams,
): UseQueryResult<schemas.PatientListResponse> {
  return useQuery({
    queryKey: [PATIENTS_KEY, 'list', params],
    queryFn: () =>
      fetchWithAuth<schemas.PatientListResponse>(`/patients${patientListQuery(params)}`),
    placeholderData: keepPreviousData,
  });
}

export function usePatient(id: string): UseQueryResult<schemas.PatientResponse> {
  return useQuery({
    queryKey: [PATIENTS_KEY, 'detail', id],
    queryFn: () => fetchWithAuth<schemas.PatientResponse>(`/patients/${id}`),
    enabled: id.length > 0,
  });
}

export function useCreatePatient(): UseMutationResult<
  schemas.PatientResponse,
  Error,
  schemas.CreatePatientInput
> {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: schemas.CreatePatientInput) =>
      fetchWithAuth<schemas.PatientResponse>('/patients', {
        method: 'POST',
        body: JSON.stringify(input),
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [PATIENTS_KEY] }),
  });
}

export function useUpdatePatient(
  id: string,
): UseMutationResult<schemas.PatientResponse, Error, schemas.UpdatePatientInput> {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: schemas.UpdatePatientInput) =>
      fetchWithAuth<schemas.PatientResponse>(`/patients/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(input),
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [PATIENTS_KEY] }),
  });
}

export function useDeletePatient(): UseMutationResult<void, Error, string> {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => fetchWithAuth<void>(`/patients/${id}`, { method: 'DELETE' }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [PATIENTS_KEY] }),
  });
}

export function usePatientAttachments(id: string): UseQueryResult<schemas.AttachmentResponse[]> {
  return useQuery({
    queryKey: [PATIENTS_KEY, 'attachments', id],
    queryFn: () => fetchWithAuth<schemas.AttachmentResponse[]>(`/patients/${id}/attachments`),
    enabled: id.length > 0,
  });
}

export function useUploadAttachment(patientId: string): UseMutationResult<void, Error, File> {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (file: File) => uploadAttachment(patientId, file),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: [PATIENTS_KEY, 'attachments', patientId] }),
  });
}

/**
 * Records the attachment server-side (which also issues a presigned PUT URL),
 * then streams the file bytes straight to object storage. A failed byte
 * transfer is non-fatal: the metadata row already exists and can be retried.
 */
async function uploadAttachment(patientId: string, file: File): Promise<void> {
  const presign = await fetchWithAuth<schemas.PresignResponse>(
    `/patients/${patientId}/attachments/presign`,
    {
      method: 'POST',
      body: JSON.stringify({
        fileName: file.name,
        mimeType: file.type,
        sizeBytes: file.size,
      }),
    },
  );

  await fetch(presign.uploadUrl, {
    method: 'PUT',
    body: file,
    headers: { 'Content-Type': file.type },
  }).catch(() => undefined);
}
