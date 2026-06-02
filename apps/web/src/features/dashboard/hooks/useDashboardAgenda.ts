'use client';

import { useQuery } from '@tanstack/react-query';
import { schemas } from '@clinic/shared';
import { todayIsoDate } from '@clinic/utils/date';

import { fetchWithAuth } from '@/lib/dashboard-api';

interface UseDashboardAgendaOptions {
  /** ISO date string (YYYY-MM-DD). Defaults to today. */
  date?: string;
}

export type DashboardAgenda = schemas.DashboardAgenda;
export type AgendaItem = schemas.AgendaItem;

export function useDashboardAgenda(options: UseDashboardAgendaOptions = {}): {
  data: DashboardAgenda | undefined;
  isPending: boolean;
  isError: boolean;
  refetch: () => void;
} {
  const date = options.date ?? todayIsoDate();

  const query = useQuery({
    queryKey: ['dashboard', 'agenda', date] as const,
    queryFn: async () => {
      const raw = await fetchWithAuth<unknown>(`/dashboard/agenda?date=${date}`);
      const result = schemas.dashboardAgendaResponseSchema.safeParse(raw);
      if (!result.success) {
        throw new Error('Invalid response from /dashboard/agenda');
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
