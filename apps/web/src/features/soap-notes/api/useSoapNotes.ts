'use client';

import { schemas } from '@clinic/shared';
import {
  useMutation,
  useQuery,
  useQueryClient,
  type UseMutationResult,
  type UseQueryResult,
} from '@tanstack/react-query';

import { fetchWithAuth } from '@/lib/dashboard-api';
import { DASHBOARD_QUERY_KEY } from '@/lib/dashboardQueryKey';

const SOAP_NOTES_KEY = 'soap-notes';

export function useSoapNoteList(patientId: string): UseQueryResult<schemas.SoapNoteResponse[]> {
  return useQuery({
    queryKey: [SOAP_NOTES_KEY, 'list', patientId],
    queryFn: () => fetchWithAuth<schemas.SoapNoteResponse[]>(`/patients/${patientId}/soap-notes`),
    enabled: patientId.length > 0,
  });
}

export function useCreateSoapNote(
  patientId: string,
): UseMutationResult<schemas.SoapNoteResponse, Error, schemas.CreateSoapNoteInput> {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: schemas.CreateSoapNoteInput) =>
      fetchWithAuth<schemas.SoapNoteResponse>(`/patients/${patientId}/soap-notes`, {
        method: 'POST',
        body: JSON.stringify(input),
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: [SOAP_NOTES_KEY, 'list', patientId] });
      void queryClient.invalidateQueries({ queryKey: DASHBOARD_QUERY_KEY });
    },
  });
}

export function useUpdateSoapNote(
  patientId: string,
): UseMutationResult<
  schemas.SoapNoteResponse,
  Error,
  { id: string } & schemas.UpdateSoapNoteInput
> {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...input }: { id: string } & schemas.UpdateSoapNoteInput) =>
      fetchWithAuth<schemas.SoapNoteResponse>(`/soap-notes/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(input),
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: [SOAP_NOTES_KEY, 'list', patientId] });
      void queryClient.invalidateQueries({ queryKey: DASHBOARD_QUERY_KEY });
    },
  });
}
