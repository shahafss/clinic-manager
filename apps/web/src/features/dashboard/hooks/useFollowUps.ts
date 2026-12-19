'use client';

import { useQuery } from '@tanstack/react-query';
import { schemas } from '@clinic/shared';

import { fetchWithAuth } from '@/lib/dashboard-api';
import { DASHBOARD_QUERY_KEY } from '@/lib/dashboardQueryKey';

export type DashboardFollowUps = schemas.DashboardFollowUps;
export type FollowUpItem = schemas.FollowUpItem;

export function useFollowUps(weeks = 4): {
  data: DashboardFollowUps | undefined;
  isPending: boolean;
  isError: boolean;
  refetch: () => void;
} {
  const query = useQuery({
    queryKey: [...DASHBOARD_QUERY_KEY, 'follow-ups', weeks] as const,
    queryFn: async () => {
      const raw = await fetchWithAuth<unknown>(`/dashboard/follow-ups?weeks=${weeks}`);
      const result = schemas.dashboardFollowUpsResponseSchema.safeParse(raw);
      if (!result.success) {
        throw new Error('Invalid response from /dashboard/follow-ups');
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
