'use client';

import { useQuery } from '@tanstack/react-query';
import { schemas } from '@clinic/shared';

import { fetchWithAuth } from '@/lib/dashboard-api';
import { DASHBOARD_QUERY_KEY } from '@/lib/dashboardQueryKey';

const ACTIVITY_QUERY_KEY = [...DASHBOARD_QUERY_KEY, 'activity'] as const;
const DEFAULT_LIMIT = 20;

export type DashboardActivity = schemas.DashboardActivity;
export type ActivityItem = schemas.ActivityItem;

export function useDashboardActivity(limit: number = DEFAULT_LIMIT): {
  data: DashboardActivity | undefined;
  isPending: boolean;
  isError: boolean;
  refetch: () => void;
} {
  const query = useQuery({
    queryKey: [...ACTIVITY_QUERY_KEY, limit] as const,
    queryFn: async () => {
      const raw = await fetchWithAuth<unknown>(`/dashboard/activity?limit=${limit}`);
      const result = schemas.dashboardActivityResponseSchema.safeParse(raw);
      if (!result.success) {
        throw new Error('Invalid response from /dashboard/activity');
      }
      return result.data;
    },
  });

  return {
    data: query.data,
    isPending: query.isPending,
    isError: query.isError,
    refetch: query.refetch,
  };
}
