'use client';

import { useQuery } from '@tanstack/react-query';
import { schemas } from '@clinic/shared';

import { fetchWithAuth } from '@/lib/dashboard-api';
import { DASHBOARD_QUERY_KEY } from '@/lib/dashboardQueryKey';

export type DashboardBirthdays = schemas.DashboardBirthdays;
export type BirthdayItem = schemas.BirthdayItem;

export function useBirthdays(days = 7): {
  data: DashboardBirthdays | undefined;
  isPending: boolean;
  isError: boolean;
  refetch: () => void;
} {
  const query = useQuery({
    queryKey: [...DASHBOARD_QUERY_KEY, 'birthdays', days] as const,
    queryFn: async () => {
      const raw = await fetchWithAuth<unknown>(`/dashboard/birthdays?days=${days}`);
      const result = schemas.dashboardBirthdaysResponseSchema.safeParse(raw);
      if (!result.success) {
        throw new Error('Invalid response from /dashboard/birthdays');
      }
      return result.data;
    },
    staleTime: 30_000,
  });

  return {
    data: query.data,
    isPending: query.isPending,
    isError: query.isError,
    refetch: query.refetch,
  };
}
