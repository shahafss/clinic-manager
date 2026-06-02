'use client';

import { useQuery } from '@tanstack/react-query';
import { schemas } from '@clinic/shared';

import { fetchWithAuth } from '@/lib/dashboard-api';

const METRICS_QUERY_KEY = ['dashboard', 'metrics'] as const;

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
