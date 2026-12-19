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

const APPOINTMENTS_KEY = 'appointments';

export interface AppointmentWindowParams {
  from: string;
  to: string;
  patientId?: string;
}

export function useAppointmentList(
  params: AppointmentWindowParams,
): UseQueryResult<schemas.AppointmentResponse[]> {
  const search = new URLSearchParams({ from: params.from, to: params.to });
  if (params.patientId) search.set('patientId', params.patientId);

  return useQuery({
    queryKey: [APPOINTMENTS_KEY, 'list', params],
    queryFn: () =>
      fetchWithAuth<schemas.AppointmentResponse[]>(`/appointments?${search.toString()}`),
    enabled: Boolean(params.from && params.to),
  });
}

export function useAppointment(id: string): UseQueryResult<schemas.AppointmentResponse> {
  return useQuery({
    queryKey: [APPOINTMENTS_KEY, 'detail', id],
    queryFn: () => fetchWithAuth<schemas.AppointmentResponse>(`/appointments/${id}`),
    enabled: id.length > 0,
  });
}

export interface CreateAppointmentVariables extends schemas.CreateAppointmentInput {}

export function useCreateAppointment(): UseMutationResult<
  schemas.AppointmentResponse | schemas.RecurringAppointmentResponse,
  Error,
  CreateAppointmentVariables
> {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateAppointmentVariables) =>
      fetchWithAuth<schemas.AppointmentResponse | schemas.RecurringAppointmentResponse>(
        '/appointments',
        { method: 'POST', body: JSON.stringify(input) },
      ),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: [APPOINTMENTS_KEY] });
      void queryClient.invalidateQueries({ queryKey: DASHBOARD_QUERY_KEY });
    },
  });
}

export function useUpdateAppointment(): UseMutationResult<
  schemas.AppointmentResponse,
  Error,
  { id: string } & schemas.UpdateAppointmentInput
> {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...input }: { id: string } & schemas.UpdateAppointmentInput) =>
      fetchWithAuth<schemas.AppointmentResponse>(`/appointments/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(input),
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: [APPOINTMENTS_KEY] });
      void queryClient.invalidateQueries({ queryKey: DASHBOARD_QUERY_KEY });
    },
  });
}

export function useApplyAppointmentStatus(): UseMutationResult<
  schemas.AppointmentResponse,
  Error,
  { id: string; status: schemas.AppointmentStatus }
> {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: schemas.AppointmentStatus }) =>
      fetchWithAuth<schemas.AppointmentResponse>(`/appointments/${id}/status`, {
        method: 'POST',
        body: JSON.stringify({ status }),
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: [APPOINTMENTS_KEY] });
      void queryClient.invalidateQueries({ queryKey: DASHBOARD_QUERY_KEY });
    },
  });
}

export function useDeleteAppointment(): UseMutationResult<
  schemas.AppointmentResponse,
  Error,
  string
> {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      fetchWithAuth<schemas.AppointmentResponse>(`/appointments/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: [APPOINTMENTS_KEY] });
      void queryClient.invalidateQueries({ queryKey: DASHBOARD_QUERY_KEY });
    },
  });
}
