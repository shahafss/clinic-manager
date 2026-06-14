'use client';

import { useQuery } from '@tanstack/react-query';
import { schemas } from '@clinic/shared';

import { fetchWithAuth } from '@/lib/dashboard-api';

const ACTION_ITEMS_QUERY_KEY = ['dashboard', 'action-items'] as const;

export type DashboardActionItems = schemas.DashboardActionItems;
export type ActionItem = schemas.ActionItem;

export function useActionItems(): {
  data: DashboardActionItems | undefined;
  isPending: boolean;
  isError: boolean;
  refetch: () => void;
} {
  const query = useQuery({
    queryKey: ACTION_ITEMS_QUERY_KEY,
    queryFn: async () => {
      const raw = await fetchWithAuth<unknown>('/dashboard/action-items');
      const result = schemas.dashboardActionItemsResponseSchema.safeParse(raw);
      if (!result.success) {
        throw new Error('Invalid response from /dashboard/action-items');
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
