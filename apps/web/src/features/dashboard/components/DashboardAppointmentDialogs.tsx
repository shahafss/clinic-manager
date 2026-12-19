'use client';

import type { schemas } from '@clinic/shared';
import { attentionOpenErrorKind, type AttentionItem } from '@clinic/utils/dashboard';
import { useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import dynamic from 'next/dynamic';
import { useEffect, useRef, useState, type JSX, type ReactNode, type RefObject } from 'react';

import { useToast } from '@/components/Toast/ToastProvider';
import {
  useDeleteAppointment,
  useUpdateAppointment,
} from '@/features/appointments/api/useAppointments';
import type { AppointmentModalProps } from '@/features/appointments/components/AppointmentModal/AppointmentModal';
import { focusIsLost } from '@/features/appointments/lib/focusAppointmentBlock';
import { readApiError } from '@/features/appointments/lib/readApiError';
import { fetchWithAuth } from '@/lib/dashboard-api';
import { DASHBOARD_QUERY_KEY } from '@/lib/dashboardQueryKey';

import { DashboardAppointmentView } from './DashboardAppointmentView';

const AppointmentModal = dynamic(
  () =>
    import('@/features/appointments/components/AppointmentModal/AppointmentModal').then(
      (module) => module.AppointmentModal,
    ),
  { ssr: false },
);

/** How long after a close or a "gone" the next list refresh may still move focus. */
const REFRESH_WAIT_MS = 3000;

type DialogAppointment = schemas.AppointmentResponse & { readonly patientName: string };

type DialogState =
  | { readonly kind: 'closed' }
  | { readonly kind: 'loading'; readonly appointmentId: string; readonly patientName: string }
  | { readonly kind: 'view'; readonly appointment: DialogAppointment }
  | { readonly kind: 'edit'; readonly appointment: DialogAppointment };

interface DashboardAppointmentControls {
  /** Loads the item's appointment and opens its details; ignored while one is loading or open. */
  readonly open: (item: AttentionItem, opener: HTMLButtonElement) => void;
  /** The appointment being loaded, if any. */
  readonly loadingAppointmentId: string | null;
}

interface DashboardAppointmentDialogsProps {
  /** The attention tile's title: where focus goes when the opening button is gone. */
  readonly titleRef: RefObject<HTMLHeadingElement | null>;
  /** `dataUpdatedAt` of the action-items query: a change means the list was refreshed. */
  readonly listUpdatedAt: number;
  readonly children: (controls: DashboardAppointmentControls) => ReactNode;
}

/**
 * Opens an unconfirmed appointment's details (and from there its edit dialog) on the
 * dashboard itself. The tile is drawn by `children`, which gets the way to open a dialog.
 */
export function DashboardAppointmentDialogs({
  titleRef,
  listUpdatedAt,
  children,
}: DashboardAppointmentDialogsProps): JSX.Element {
  const t = useTranslations('dashboard.attention');
  const queryClient = useQueryClient();
  const { addToast } = useToast();
  const updateAppointment = useUpdateAppointment();
  const deleteAppointment = useDeleteAppointment();

  const [state, setState] = useState<DialogState>({ kind: 'closed' });
  // The button that opened the dialog, to give focus back to.
  const openerRef = useRef<HTMLButtonElement | null>(null);
  // The load in flight; a response that finds another value (or null) is stale and dropped.
  const loadRef = useRef<object | null>(null);
  // Set when a dialog closed: focus is restored, then the next list refresh is checked.
  const restoreFocusRef = useRef(false);
  // When set, the time until which the next list refresh may move focus to the title.
  const watchRefreshUntilRef = useRef<number | null>(null);

  useEffect(
    () => () => {
      loadRef.current = null;
    },
    [],
  );

  useEffect(() => {
    if (state.kind !== 'closed' || !restoreFocusRef.current) return;
    restoreFocusRef.current = false;
    const opener = openerRef.current;
    openerRef.current = null;
    if (opener?.isConnected) {
      opener.focus();
      watchRefreshUntilRef.current = performance.now() + REFRESH_WAIT_MS;
    } else {
      titleRef.current?.focus();
    }
  }, [state.kind, titleRef]);

  useEffect(() => {
    const until = watchRefreshUntilRef.current;
    if (until === null) return;
    watchRefreshUntilRef.current = null;
    if (performance.now() <= until && focusIsLost()) titleRef.current?.focus();
  }, [listUpdatedAt, titleRef]);

  const close = (): void => {
    restoreFocusRef.current = true;
    setState({ kind: 'closed' });
  };

  // The appointment is gone (deleted, or cancelled in another tab): say so and refresh the list.
  const reportGone = (): void => {
    addToast(t('gone'), 'error');
    watchRefreshUntilRef.current = performance.now() + REFRESH_WAIT_MS;
    void queryClient.invalidateQueries({ queryKey: DASHBOARD_QUERY_KEY });
  };

  const open = (item: AttentionItem, opener: HTMLButtonElement): void => {
    if (loadRef.current !== null || state.kind !== 'closed') return;
    const load = {};
    loadRef.current = load;
    openerRef.current = opener;
    const patientName = item.patient.fullName;
    setState({ kind: 'loading', appointmentId: item.appointmentId, patientName });
    void queryClient
      .fetchQuery({
        queryKey: ['appointments', 'detail', item.appointmentId],
        queryFn: () =>
          fetchWithAuth<schemas.AppointmentResponse>(`/appointments/${item.appointmentId}`),
        staleTime: 0,
        retry: false,
      })
      .then(
        (appointment) => {
          if (loadRef.current !== load) return;
          loadRef.current = null;
          if (appointment.status === 'CANCELLED') {
            setState({ kind: 'closed' });
            reportGone();
            return;
          }
          setState({ kind: 'view', appointment: { ...appointment, patientName } });
        },
        (error: unknown) => {
          if (loadRef.current !== load) return;
          loadRef.current = null;
          setState({ kind: 'closed' });
          if (attentionOpenErrorKind(readApiError(error).status) === 'gone') {
            reportGone();
          } else {
            addToast(t('openFailed'), 'error');
          }
        },
      );
  };

  const handleSubmit: AppointmentModalProps['onSubmit'] = async (values) => {
    if (state.kind !== 'edit') return;
    const { recurrence: _recurrence, ...updateFields } = values;
    await updateAppointment.mutateAsync({ id: state.appointment.id, ...updateFields });
    close();
  };

  const handleDelete = async (): Promise<void> => {
    if (state.kind !== 'edit') return;
    await deleteAppointment.mutateAsync(state.appointment.id);
    close();
  };

  return (
    <>
      {children({
        open,
        loadingAppointmentId: state.kind === 'loading' ? state.appointmentId : null,
      })}
      {state.kind === 'view' ? (
        <DashboardAppointmentView
          appointment={state.appointment}
          onEdit={() => setState({ kind: 'edit', appointment: state.appointment })}
          onClose={close}
        />
      ) : null}
      {state.kind === 'edit' ? (
        <AppointmentModal
          mode="edit"
          appointment={state.appointment}
          onSubmit={handleSubmit}
          onClose={close}
          onDelete={handleDelete}
        />
      ) : null}
    </>
  );
}
