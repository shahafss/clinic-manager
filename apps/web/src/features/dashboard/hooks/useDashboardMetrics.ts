'use client';

import { useQuery } from '@tanstack/react-query';
import { schemas } from '@clinic/shared';

import { fetchWithAuth } from '@/lib/dashboard-api';
import { DASHBOARD_QUERY_KEY } from '@/lib/dashboardQueryKey';

const METRICS_QUERY_KEY = [...DASHBOARD_QUERY_KEY, 'metrics'] as const;

export type DashboardMetrics = schemas.DashboardMetrics;

export function useDashboardMetrics(): {
  data: DashboardMetrics | undefined;
  isPending: boolean;
  isError: boolean;
  refetch: () => void;
} {
  const query = useQuery({
    queryKey: METRICS_QUERY_KEY,
    queryFn: async () => {
      const raw = await fetchWithAuth<unknown>('/dashboard/metrics');
      const result = schemas.dashboardMetricsResponseSchema.safeParse(raw);
      if (!result.success) {
        throw new Error('Invalid response from /dashboard/metrics');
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
