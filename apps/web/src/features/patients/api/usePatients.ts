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
  options: { enabled?: boolean } = {},
): UseQueryResult<schemas.PatientListResponse> {
  return useQuery({
    queryKey: [PATIENTS_KEY, 'list', params],
    queryFn: () =>
      fetchWithAuth<schemas.PatientListResponse>(`/patients${patientListQuery(params)}`),
    placeholderData: keepPreviousData,
    enabled: options.enabled ?? true,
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

export function useDeleteAttachment(patientId: string): UseMutationResult<void, Error, string> {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (attachmentId: string) =>
      fetchWithAuth<void>(`/patients/${patientId}/attachments/${attachmentId}`, {
        method: 'DELETE',
      }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: [PATIENTS_KEY, 'attachments', patientId] }),
  });
}

/**
 * Three-step upload: (1) ask the API to mint a presigned PUT URL — this does
 * NOT create a DB row; (2) stream the file bytes straight to object storage;
 * (3) ONLY on a 2xx PUT response, call `/confirm` so the API creates the
 * tracking row. A non-2xx PUT throws and short-circuits, so no DB row is
 * ever created for a file that isn't really in storage — phantoms are
 * impossible by construction.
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

  // Strict status check — NO `.catch(() => undefined)`, NO `try/finally`
  // that proceeds on failure. A network error rejects the fetch promise; a
  // non-2xx response throws explicitly. Either way, control exits before
  // the `confirm` call below — so the DB stays in sync with object storage.
  let putResponse: Response;
  try {
    putResponse = await fetch(presign.uploadUrl, {
      method: 'PUT',
      body: file,
      headers: { 'Content-Type': file.type },
    });
  } catch (networkError) {
    const message = networkError instanceof Error ? networkError.message : String(networkError);
    throw new Error(`Upload failed: could not reach storage (${message})`);
  }

  if (!putResponse.ok) {
    throw new Error(
      `Upload failed: storage rejected the file (HTTP ${putResponse.status} ${putResponse.statusText}).`,
    );
  }

  await fetchWithAuth<schemas.AttachmentResponse>(`/patients/${patientId}/attachments/confirm`, {
    method: 'POST',
    body: JSON.stringify({
      storageKey: presign.storageKey,
      fileName: file.name,
      mimeType: file.type,
      sizeBytes: file.size,
    }),
  });
}
