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

const TREATMENT_TYPES_KEY = 'treatment-types';

export function useTreatmentTypeList(
  includeInactive = false,
): UseQueryResult<schemas.TreatmentTypeResponse[]> {
  return useQuery({
    queryKey: [TREATMENT_TYPES_KEY, 'list', includeInactive],
    queryFn: () =>
      fetchWithAuth<schemas.TreatmentTypeResponse[]>(
        `/treatment-types${includeInactive ? '?includeInactive=true' : ''}`,
      ),
  });
}

export function useTreatmentType(id: string): UseQueryResult<schemas.TreatmentTypeResponse> {
  return useQuery({
    queryKey: [TREATMENT_TYPES_KEY, 'detail', id],
    queryFn: () => fetchWithAuth<schemas.TreatmentTypeResponse>(`/treatment-types/${id}`),
    enabled: id.length > 0,
  });
}

export function useCreateTreatmentType(): UseMutationResult<
  schemas.TreatmentTypeResponse,
  Error,
  schemas.CreateTreatmentTypeInput
> {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: schemas.CreateTreatmentTypeInput) =>
      fetchWithAuth<schemas.TreatmentTypeResponse>('/treatment-types', {
        method: 'POST',
        body: JSON.stringify(input),
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: [TREATMENT_TYPES_KEY] });
    },
  });
}

export function useUpdateTreatmentType(
  id: string,
): UseMutationResult<schemas.TreatmentTypeResponse, Error, schemas.UpdateTreatmentTypeInput> {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: schemas.UpdateTreatmentTypeInput) =>
      fetchWithAuth<schemas.TreatmentTypeResponse>(`/treatment-types/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(input),
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: [TREATMENT_TYPES_KEY] });
    },
  });
}

export function useDeactivateTreatmentType(): UseMutationResult<
  schemas.TreatmentTypeResponse,
  Error,
  string
> {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      fetchWithAuth<schemas.TreatmentTypeResponse>(`/treatment-types/${id}`, {
        method: 'DELETE',
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: [TREATMENT_TYPES_KEY] });
    },
  });
}

/**
 * Toggles isActive for any treatment type in the list without requiring the
 * id at hook-creation time (use when iterating a list of rows).
 */
export function useToggleTreatmentTypeStatus(): UseMutationResult<
  schemas.TreatmentTypeResponse,
  Error,
  { id: string; isActive: boolean }
> {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, isActive }) =>
      fetchWithAuth<schemas.TreatmentTypeResponse>(`/treatment-types/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ isActive }),
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: [TREATMENT_TYPES_KEY] });
    },
  });
}
